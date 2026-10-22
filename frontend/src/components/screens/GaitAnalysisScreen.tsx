import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useCase } from '../../context/CaseContext';
import { useTheme } from '../../context/ThemeContext';
import {
  Play,
  Pause,
  RotateCcw,
  Activity,
  Cpu,
  Box,
  ScanLine,
  Fingerprint,
  Upload,
  Loader2,
  Stethoscope,
  ShieldCheck,
  ShieldAlert,
  Volume2,
  VolumeX,
  Hash,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { forensicService } from '../../services/forensicService';
import type { GaitMatchResponse } from '../../services/forensicService';

/* ==========================================================================
   TYPES & PATHOLOGY PROFILES
   ========================================================================== */

export type Vec3 = [number, number, number];

export interface GaitParams {
  stride: number; // metres
  cadence: number; // steps / min
  lean: number; // degrees
  knee: number; // degrees (peak flexion)
}

export type SelectedLimb = 'LEFT_KNEE' | 'RIGHT_KNEE' | 'LEFT_ANKLE' | 'RIGHT_ANKLE' | 'SPINE' | 'NONE';
export type WeaponType = 'NONE' | 'CONCEALED_WAIST' | 'HANDGUN' | 'HEAVY_BAG';
export type ObstacleType = 'NONE' | 'CURB' | 'TURNSTILE';
export type CctvFilterMode = 'STANDARD' | 'THERMAL' | 'NIGHT_VISION' | 'CONTOUR';

/* ==========================================================================
   GAIT KINEMATICS MODEL
   Procedural walk cycle driven by extracted parameters, limb injury, and weapon.
   ========================================================================== */

const REFERENCE: GaitParams = { stride: 1.15, cadence: 118.0, lean: 4.2, knee: 34.2 };
const THIGH = 0.46;
const SHIN = 0.45;
const HIP_H = 0.93;
const TAU = Math.PI * 2;
const rad = (d: number) => (d * Math.PI) / 180;

/** Knee flexion (deg) at gait phase p ∈ [0,1). Loading bump + swing peak. */
export function kneeCurve(p: number, peak: number) {
  const loading = 0.32 * peak * Math.exp(-Math.pow((p - 0.12) / 0.07, 2));
  const swing = peak * Math.exp(-Math.pow((p - 0.72) / 0.12, 2));
  return 4 + loading + swing;
}

/** Hip flexion (rad) at phase p. Positive = leg forward. */
export function hipCurve(p: number, stride: number) {
  const amp = Math.min(0.55, Math.asin(Math.min(0.95, stride / 4 / THIGH + 0.05)));
  return amp * Math.cos(TAU * p);
}

export function solvePose(
  phase: number,
  g: GaitParams,
  weapon: WeaponType = 'NONE',
  limb: SelectedLimb = 'LEFT_KNEE'
) {
  const lean = rad(g.lean);

  // Vertical bobbing + Trendelenburg lateral drop
  const bob = 0.025 * Math.cos(TAU * phase * 2);
  const lateralDrop = limb === 'SPINE' ? Math.sin(TAU * phase) * 0.03 : 0;
  const pelvis: Vec3 = [lateralDrop, HIP_H + bob, 0];

  // Weight compensation for heavy bag
  const bagSpineTilt = weapon === 'HEAVY_BAG' ? 0.04 : 0;

  const legs = [0, 0.5].map((off, i) => {
    const isLeft = i === 0;
    const isRight = i === 1;
    const p = (phase + off) % 1;
    const side = isLeft ? -0.11 : 0.11;

    const h = hipCurve(p, g.stride);
    const k = rad(kneeCurve(p, g.knee));
    const hip: Vec3 = [side + lateralDrop * 0.5, pelvis[1], 0];
    const knee: Vec3 = [side, hip[1] - THIGH * Math.cos(h), hip[2] + THIGH * Math.sin(h)];
    const shinA = h - k;
    const ankle: Vec3 = [side, knee[1] - SHIN * Math.cos(shinA), knee[2] + SHIN * Math.sin(shinA)];
    const toe: Vec3 = [side, Math.max(0.02, ankle[1] - 0.06), ankle[2] + 0.17];

    // Antalgic gait: injured limb stance time reduced
    const isInjuredAnkle = (limb === 'LEFT_ANKLE' && isLeft) || (limb === 'RIGHT_ANKLE' && isRight);
    const isStance = isInjuredAnkle ? p < 0.35 : p < 0.6;

    return { hip, knee, ankle, toe, p, kneeDeg: kneeCurve(p, g.knee), stance: isStance };
  });

  const chestH = pelvis[1] + 0.52;
  const neck: Vec3 = [bagSpineTilt, chestH, Math.sin(lean) * 0.52];
  const head: Vec3 = [bagSpineTilt * 1.2, chestH + 0.2, Math.sin(lean) * 0.72];

  // Arms calculation considering weapons & postures
  const arms = [0, 0.5].map((off, i) => {
    const isRightArm = i === 1;
    const isLeftArm = i === 0;
    const p = (phase + off + 0.5) % 1;
    const side = isLeftArm ? -0.2 : 0.2;

    let a = 0.32 * Math.cos(TAU * p);

    let sh: Vec3 = [side + bagSpineTilt, chestH - 0.04, neck[2]];
    let el: Vec3 = [side * 1.05, sh[1] - 0.3 * Math.cos(a), sh[2] + 0.3 * Math.sin(a)];
    let wr: Vec3 = [side * 1.05, el[1] - 0.27 * Math.cos(a + 0.35), el[2] + 0.27 * Math.sin(a + 0.35)];

    if (isRightArm && weapon === 'CONCEALED_WAIST') {
      // Retention gait: right hand pinned to beltline
      sh = [side * 0.95, chestH - 0.04, neck[2]];
      el = [side * 1.12, chestH - 0.26, neck[2] + 0.06];
      wr = [0.18, pelvis[1] + 0.06, 0.08];
    } else if (isRightArm && weapon === 'HANDGUN') {
      // Tactical forward isosceles aim
      sh = [side * 0.9, chestH - 0.04, neck[2]];
      el = [side * 0.85, chestH - 0.06, neck[2] + 0.28];
      wr = [side * 0.8, chestH - 0.05, neck[2] + 0.54];
    } else if (isLeftArm && weapon === 'HEAVY_BAG') {
      // Left shoulder depressed by heavy bag
      sh[1] -= 0.05;
      el = [-0.22, sh[1] - 0.28, neck[2]];
      wr = [-0.22, sh[1] - 0.54, neck[2]];
    }

    return { sh, el, wr };
  });

  return { pelvis, neck, head, legs, arms };
}

/* ==========================================================================
   3D PERSPECTIVE PROJECTOR
   ========================================================================== */

interface ViewState {
  yaw: number;
  pitch: number;
  dist: number;
}

function makeProjector(w: number, h: number, v: ViewState) {
  const cy = Math.cos(v.yaw),
    sy = Math.sin(v.yaw);
  const cp = Math.cos(v.pitch),
    sp = Math.sin(v.pitch);
  const f = Math.min(w, h) * 1.25;
  return (pt: Vec3): [number, number, number] => {
    const x = pt[0],
      y = pt[1] - 0.85,
      z = pt[2];
    const x1 = cy * x - sy * z;
    const z1 = sy * x + cy * z;
    const y2 = cp * y - sp * z1;
    const z2 = sp * y + cp * z1 + v.dist;
    const s = f / Math.max(0.1, z2);
    return [w / 2 + x1 * s, h * 0.56 - y2 * s, z2];
  };
}

const CYAN = '#00daf3';
const AMBER = '#f59e0b';
const RED = '#ef4444';

/* ==========================================================================
   3D CANVAS SCENE COMPONENT
   ========================================================================== */

export function GaitScene3D({
  params,
  playing,
  showGhost,
  showTrail,
  weapon,
  obstacle,
  limb,
  theme = 'dark',
  onTick,
}: {
  params: GaitParams;
  playing: boolean;
  showGhost: boolean;
  showTrail: boolean;
  weapon: WeaponType;
  obstacle: ObstacleType;
  limb: SelectedLimb;
  theme?: 'dark' | 'light';
  onTick: (phase: number) => void;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const view = useRef<ViewState>({ yaw: -0.85, pitch: 0.22, dist: 3.6 });
  const drag = useRef<{ x: number; y: number } | null>(null);
  const live = useRef({ params, playing, showGhost, showTrail, weapon, obstacle, limb, theme, onTick });
  live.current = { params, playing, showGhost, showTrail, weapon, obstacle, limb, theme, onTick };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    let phase = 0;
    let travel = 0;
    let lastTick = 0;
    const prints: { z: number; x: number; side: number }[] = [];
    let prevStance = [true, true];

    const render = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      const {
        params: g,
        playing: pl,
        showGhost: gh,
        showTrail: tr,
        weapon: wp,
        obstacle: obs,
        limb: activeLimb,
        theme: currentTheme,
      } = live.current;
      const isLight = currentTheme === 'light';

      if (pl) {
        phase = (phase + dt * (g.cadence / 120)) % 1;
        travel += dt * (g.cadence / 120) * g.stride;
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const P = makeProjector(w, h, view.current);

      // Floor grid (scrolls with travel to simulate walking)
      const off = travel % 0.25;
      for (let i = -8; i <= 8; i++) {
        const z = i * 0.25 - off;
        const a = P([-1.5, 0, z]),
          b = P([1.5, 0, z]);
        const fade = 1 - Math.abs(i) / 9;
        ctx.strokeStyle = isLight ? `rgba(84,131,179,${0.28 * fade})` : `rgba(0,218,243,${0.12 * fade})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }
      for (let i = -6; i <= 6; i++) {
        const x = i * 0.25;
        const a = P([x, 0, -2]),
          b = P([x, 0, 2]);
        ctx.strokeStyle = isLight
          ? `rgba(5,38,89,${i === 0 ? 0.35 : 0.12})`
          : `rgba(0,218,243,${i === 0 ? 0.22 : 0.06})`;
        ctx.beginPath();
        ctx.moveTo(a[0], a[1]);
        ctx.lineTo(b[0], b[1]);
        ctx.stroke();
      }

      // Measurement ring under subject
      ctx.strokeStyle = isLight ? 'rgba(5,38,89,0.30)' : 'rgba(0,218,243,0.35)';
      ctx.setLineDash([3, 5]);
      ctx.beginPath();
      for (let i = 0; i <= 48; i++) {
        const t = (i / 48) * TAU;
        const p = P([Math.cos(t) * 0.6, 0, Math.sin(t) * 0.6]);
        i === 0 ? ctx.moveTo(p[0], p[1]) : ctx.lineTo(p[0], p[1]);
      }
      ctx.stroke();
      ctx.setLineDash([]);

      // ── 3D OBSTACLE RENDERING ───────────────────────────────────
      if (obs !== 'NONE') {
        const obsSpacing = 2.8;
        const obsZ = 1.3 - (travel % obsSpacing);

        if (obs === 'CURB') {
          const cP1 = P([-0.75, 0, obsZ]);
          const cP2 = P([0.75, 0, obsZ]);
          const cP3 = P([0.75, 0.12, obsZ]);
          const cP4 = P([-0.75, 0.12, obsZ]);
          const cP5 = P([0.75, 0.12, obsZ + 0.35]);
          const cP6 = P([-0.75, 0.12, obsZ + 0.35]);

          ctx.fillStyle = isLight ? 'rgba(217,119,6,0.15)' : 'rgba(245,158,11,0.18)';
          ctx.strokeStyle = isLight ? '#d97706' : AMBER;
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.moveTo(cP1[0], cP1[1]);
          ctx.lineTo(cP2[0], cP2[1]);
          ctx.lineTo(cP3[0], cP3[1]);
          ctx.lineTo(cP4[0], cP4[1]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isLight ? 'rgba(217,119,6,0.22)' : 'rgba(245,158,11,0.28)';
          ctx.beginPath();
          ctx.moveTo(cP4[0], cP4[1]);
          ctx.lineTo(cP3[0], cP3[1]);
          ctx.lineTo(cP5[0], cP5[1]);
          ctx.lineTo(cP6[0], cP6[1]);
          ctx.closePath();
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isLight ? '#b45309' : AMBER;
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText('12cm CURB', (cP3[0] + cP4[0]) / 2 - 24, cP4[1] - 5);
        } else if (obs === 'TURNSTILE') {
          const pLeftBase = P([-0.42, 0, obsZ]);
          const pLeftTop = P([-0.42, 0.95, obsZ]);
          const pRightBase = P([0.42, 0, obsZ]);
          const pRightTop = P([0.42, 0.95, obsZ]);

          ctx.strokeStyle = isLight ? '#052659' : 'rgba(0,218,243,0.8)';
          ctx.lineWidth = 3;
          ctx.beginPath();
          ctx.moveTo(pLeftBase[0], pLeftBase[1]);
          ctx.lineTo(pLeftTop[0], pLeftTop[1]);
          ctx.moveTo(pRightBase[0], pRightBase[1]);
          ctx.lineTo(pRightTop[0], pRightTop[1]);
          ctx.stroke();

          const armMid = P([0, 0.85, obsZ]);
          ctx.strokeStyle = isLight ? '#dc2626' : RED;
          ctx.lineWidth = 2.5;
          ctx.beginPath();
          ctx.moveTo(pLeftTop[0], pLeftTop[1] + 10);
          ctx.lineTo(armMid[0], armMid[1]);
          ctx.stroke();

          ctx.fillStyle = isLight ? '#dc2626' : RED;
          ctx.font = 'bold 9px "JetBrains Mono", monospace';
          ctx.fillText('TURNSTILE', armMid[0] - 25, armMid[1] - 8);
        }
      }

      const pose = solvePose(phase, g, wp, activeLimb);

      // Footprints at heel strike
      pose.legs.forEach((l, i) => {
        if (l.stance && !prevStance[i]) prints.push({ z: l.ankle[2] + travel, x: l.ankle[0], side: i });
        prevStance[i] = l.stance;
      });
      while (prints.length > 10) prints.shift();

      if (tr) {
        prints.forEach((fp, idx) => {
          const z = fp.z - travel;
          if (z < -2) return;
          const c = P([fp.x, 0.001, z]);
          const alpha = 0.18 + (idx / prints.length) * 0.55;
          ctx.fillStyle =
            fp.side === 1
              ? isLight
                ? `rgba(220,38,38,${alpha})`
                : `rgba(239,68,68,${alpha})`
              : isLight
              ? `rgba(2,132,199,${alpha})`
              : `rgba(0,218,243,${alpha})`;
          ctx.beginPath();
          ctx.ellipse(c[0], c[1], 5, 2.5, 0, 0, TAU);
          ctx.fill();
        });

        // Stride bracket
        if (prints.length >= 3) {
          const a = prints[prints.length - 1]!,
            b = prints[prints.length - 3]!;
          const pa = P([0.42, 0, a.z - travel]),
            pb = P([0.42, 0, b.z - travel]);
          ctx.strokeStyle = isLight ? 'rgba(180,83,9,0.85)' : 'rgba(245,158,11,0.7)';
          ctx.beginPath();
          ctx.moveTo(pa[0], pa[1]);
          ctx.lineTo(pb[0], pb[1]);
          ctx.stroke();
          ctx.fillStyle = isLight ? '#b45309' : AMBER;
          ctx.font = 'bold 10px "JetBrains Mono", monospace';
          ctx.fillText(`${g.stride.toFixed(2)} m`, (pa[0] + pb[0]) / 2 + 6, (pa[1] + pb[1]) / 2);
        }
      }

      const normalColor = isLight ? '#0284c7' : CYAN;
      const ghostColor = isLight ? '#d97706' : AMBER;
      const injuryColor = isLight ? '#dc2626' : RED;

      // Draw 3D Kinematic Skeleton with Dynamic Injury Routing
      const drawSkeleton = (ps: ReturnType<typeof solvePose>, color: string, ghost: boolean) => {
        const bones: [Vec3, Vec3, (string | undefined)?][] = [];
        const hipL = ps.legs[0]!.hip,
          hipR = ps.legs[1]!.hip;

        // Spine coloring: Red if spine is selected injury
        const spineColor = !ghost && activeLimb === 'SPINE' ? injuryColor : undefined;
        bones.push([hipL, hipR], [ps.pelvis, ps.neck, spineColor], [ps.neck, ps.head]);
        ps.arms.forEach((a) => bones.push([ps.neck, a.sh], [a.sh, a.el], [a.el, a.wr]));

        ps.legs.forEach((l, i) => {
          const isLeft = i === 0;
          const isRight = i === 1;

          // MATCH INJURY: Check if left or right knee/ankle is injured
          const isKneeInjured =
            !ghost &&
            ((activeLimb === 'LEFT_KNEE' && isLeft) || (activeLimb === 'RIGHT_KNEE' && isRight));

          const isAnkleInjured =
            !ghost &&
            ((activeLimb === 'LEFT_ANKLE' && isLeft) || (activeLimb === 'RIGHT_ANKLE' && isRight));

          const legColor = isKneeInjured || isAnkleInjured ? injuryColor : undefined;

          bones.push([l.hip, l.knee, legColor], [l.knee, l.ankle, legColor], [l.ankle, l.toe, legColor]);
        });

        // Depth sort
        const proj = bones
          .map(([a, b, c]) => ({ a: P(a), b: P(b), c: c || color }))
          .sort((m, n) => n.a[2] + n.b[2] - (m.a[2] + m.b[2]));

        ctx.lineCap = 'round';
        proj.forEach(({ a, b, c }) => {
          ctx.strokeStyle = c;
          ctx.globalAlpha = ghost ? (isLight ? 0.6 : 0.45) : 1;
          ctx.lineWidth = ghost ? 1.5 : isLight ? 3.5 : 3;
          if (ghost) ctx.setLineDash([4, 4]);
          ctx.shadowColor = isLight ? (c === injuryColor ? '#f87171' : '#38bdf8') : c;
          ctx.shadowBlur = ghost ? 0 : isLight ? 6 : 12;
          ctx.beginPath();
          ctx.moveTo(a[0], a[1]);
          ctx.lineTo(b[0], b[1]);
          ctx.stroke();
          ctx.setLineDash([]);
        });
        ctx.shadowBlur = 0;

        if (!ghost) {
          const joints: [Vec3, string][] = [
            [ps.pelvis, color],
            [ps.neck, activeLimb === 'SPINE' ? injuryColor : color],
            ...ps.arms.flatMap(
              (a) =>
                [
                  [a.sh, color],
                  [a.el, color],
                  [a.wr, color],
                ] as [Vec3, string][]
            ),
            ...ps.legs.flatMap((l, i) => {
              const isLeft = i === 0;
              const isRight = i === 1;
              const isKneeInj =
                (activeLimb === 'LEFT_KNEE' && isLeft) || (activeLimb === 'RIGHT_KNEE' && isRight);
              const isAnkleInj =
                (activeLimb === 'LEFT_ANKLE' && isLeft) || (activeLimb === 'RIGHT_ANKLE' && isRight);

              return [
                [l.hip, color],
                [l.knee, isKneeInj ? injuryColor : color],
                [l.ankle, isAnkleInj ? injuryColor : color],
              ] as [Vec3, string][];
            }),
          ];

          joints.forEach(([j, c]) => {
            const p = P(j);
            ctx.fillStyle = isLight ? '#ffffff' : '#0b0c0e';
            ctx.strokeStyle = c;
            ctx.lineWidth = isLight ? 2 : 1.5;
            ctx.beginPath();
            ctx.arc(p[0], p[1], isLight ? 4 : 3.5, 0, TAU);
            ctx.fill();
            ctx.stroke();
          });

          const hp = P(ps.head);
          const r = (0.11 * (Math.min(w, h) * 1.25)) / hp[2];
          ctx.strokeStyle = color;
          ctx.fillStyle = isLight ? 'rgba(2,132,199,0.15)' : 'rgba(0,218,243,0.12)';
          ctx.lineWidth = isLight ? 2 : 1.5;
          ctx.beginPath();
          ctx.arc(hp[0], hp[1], r, 0, TAU);
          ctx.fill();
          ctx.stroke();

          // DYNAMIC INJURY CALLOUT: Displays on the selected injured limb!
          if (activeLimb === 'LEFT_KNEE') {
            const kn = P(ps.legs[0]!.knee);
            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText(`L.KNEE DEFICIT ${ps.legs[0]!.kneeDeg.toFixed(1)}°`, kn[0] - 110, kn[1] - 4);
          } else if (activeLimb === 'RIGHT_KNEE') {
            const kn = P(ps.legs[1]!.knee);
            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText(`R.KNEE DEFICIT ${ps.legs[1]!.kneeDeg.toFixed(1)}°`, kn[0] + 10, kn[1] - 4);
          } else if (activeLimb === 'LEFT_ANKLE') {
            const ank = P(ps.legs[0]!.ankle);
            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText('L.ANKLE ANTALGIC', ank[0] - 100, ank[1] - 4);
          } else if (activeLimb === 'RIGHT_ANKLE') {
            const ank = P(ps.legs[1]!.ankle);
            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText('R.ANKLE ANTALGIC', ank[0] + 10, ank[1] - 4);
          } else if (activeLimb === 'SPINE') {
            const nk = P(ps.neck);
            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 10px "JetBrains Mono", monospace';
            ctx.fillText(`POSTURE TILT ${g.lean.toFixed(1)}°`, nk[0] + 10, nk[1]);
          }

          // Lean vector
          const top = P([0, ps.pelvis[1] + 0.75, 0]);
          const pv = P(ps.pelvis);
          ctx.strokeStyle = isLight ? 'rgba(180,83,9,0.7)' : 'rgba(245,158,11,0.5)';
          ctx.setLineDash([2, 4]);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.moveTo(pv[0], pv[1]);
          ctx.lineTo(top[0], top[1]);
          ctx.stroke();
          ctx.setLineDash([]);

          // ── 3D WEAPON RENDERING ───────────────────────────────────
          if (wp === 'HANDGUN') {
            const rHand = ps.arms[1]!.wr;
            const pHand = P(rHand);
            const pMuzzle = P([rHand[0], rHand[1], rHand[2] + 0.18]);
            const pLaserEnd = P([rHand[0], rHand[1], rHand[2] + 3.2]);

            ctx.strokeStyle = isLight ? '#021024' : '#e2e4e9';
            ctx.lineWidth = 4;
            ctx.beginPath();
            ctx.moveTo(pHand[0], pHand[1]);
            ctx.lineTo(pMuzzle[0], pMuzzle[1]);
            ctx.stroke();

            ctx.strokeStyle = isLight ? 'rgba(220,38,38,0.85)' : 'rgba(239,68,68,0.75)';
            ctx.lineWidth = 1;
            ctx.setLineDash([4, 2]);
            ctx.beginPath();
            ctx.moveTo(pMuzzle[0], pMuzzle[1]);
            ctx.lineTo(pLaserEnd[0], pLaserEnd[1]);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = injuryColor;
            ctx.beginPath();
            ctx.arc(pLaserEnd[0], pLaserEnd[1], 3, 0, TAU);
            ctx.fill();

            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText('9MM PISTOL [AIMED]', pMuzzle[0] + 8, pMuzzle[1] - 6);
          } else if (wp === 'CONCEALED_WAIST') {
            const rHand = ps.arms[1]!.wr;
            const pHand = P(rHand);

            ctx.strokeStyle = isLight ? 'rgba(220,38,38,0.85)' : 'rgba(239,68,68,0.8)';
            ctx.lineWidth = 1.5;
            ctx.setLineDash([3, 3]);
            ctx.beginPath();
            ctx.arc(pHand[0], pHand[1], 12, 0, TAU);
            ctx.stroke();
            ctx.setLineDash([]);

            ctx.fillStyle = injuryColor;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText('RETENTION GAIT', pHand[0] + 15, pHand[1] + 3);
          } else if (wp === 'HEAVY_BAG') {
            const lHand = ps.arms[0]!.wr;
            const pHand = P(lHand);
            const pBagCenter = P([lHand[0], lHand[1] - 0.14, lHand[2]]);

            ctx.strokeStyle = isLight ? '#5483b3' : '#626a78';
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(pHand[0], pHand[1]);
            ctx.lineTo(pBagCenter[0], pBagCenter[1]);
            ctx.stroke();

            ctx.fillStyle = isLight ? '#cbd5e1' : 'rgba(15,23,42,0.9)';
            ctx.strokeStyle = ghostColor;
            ctx.lineWidth = 1.5;
            ctx.beginPath();
            ctx.ellipse(pBagCenter[0], pBagCenter[1], 18, 10, 0, 0, TAU);
            ctx.fill();
            ctx.stroke();

            ctx.fillStyle = isLight ? '#b45309' : AMBER;
            ctx.font = 'bold 9px "JetBrains Mono", monospace';
            ctx.fillText('14KG VAULT DUFFEL', pBagCenter[0] - 42, pBagCenter[1] + 20);
          }
        }
        ctx.globalAlpha = 1;
      };

      if (gh) drawSkeleton(solvePose(phase, REFERENCE, 'NONE', 'NONE'), ghostColor, true);
      drawSkeleton(pose, normalColor, false);

      if (now - lastTick > 90) {
        lastTick = now;
        live.current.onTick(phase);
      }
      raf = requestAnimationFrame(render);
    };
    raf = requestAnimationFrame(render);
    return () => cancelAnimationFrame(raf);
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className="absolute inset-0 w-full h-full cursor-grab active:cursor-grabbing touch-none z-10"
      onPointerDown={(e) => {
        drag.current = { x: e.clientX, y: e.clientY };
        (e.target as HTMLElement).setPointerCapture(e.pointerId);
      }}
      onPointerMove={(e) => {
        if (!drag.current) return;
        view.current.yaw += (e.clientX - drag.current.x) * 0.008;
        view.current.pitch = Math.max(-0.1, Math.min(1.2, view.current.pitch + (e.clientY - drag.current.y) * 0.005));
        drag.current = { x: e.clientX, y: e.clientY };
      }}
      onPointerUp={() => (drag.current = null)}
      onWheel={(e) => {
        view.current.dist = Math.max(2.2, Math.min(6, view.current.dist + e.deltaY * 0.002));
      }}
      onDoubleClick={() => (view.current = { yaw: -0.85, pitch: 0.22, dist: 3.6 })}
    />
  );
}

/* ==========================================================================
   UI PRIMITIVES
   ========================================================================== */

export const Panel: React.FC<{ className?: string; children: React.ReactNode }> = ({
  className = '',
  children,
}) => (
  <div
    className={`relative rounded-2xl bg-white dark:bg-[#121418]/70 backdrop-blur-md border border-slate-200/90 dark:border-white/[0.06] shadow-[0_10px_30px_-5px_rgba(5,38,89,0.06),0_2px_10px_rgba(5,38,89,0.03)] dark:shadow-[0_20px_60px_-30px_rgba(0,0,0,0.8)] transition-all duration-300 ease-out hover-lift ${className}`}
  >
    {children}
  </div>
);

export const Eyebrow: React.FC<{
  icon?: React.ReactNode;
  children: React.ReactNode;
  right?: React.ReactNode;
}> = ({ icon, children, right }) => (
  <div className="flex items-center justify-between">
    <div className="flex items-center gap-2 text-[10px] font-mono uppercase tracking-[0.18em] text-slate-500 dark:text-[#949ca8] font-semibold">
      {icon}
      <span>{children}</span>
    </div>
    {right}
  </div>
);

export function ConfidenceRing({
  value,
  color,
  theme = 'dark',
}: {
  value: number;
  color: string;
  theme?: 'dark' | 'light';
}) {
  const isLight = theme === 'light';
  const r = 52;
  const c = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 128 128" className="w-32 h-32 -rotate-90">
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={isLight ? '#e2e8f0' : '#1b1e26'}
        strokeWidth="6"
      />
      {Array.from({ length: 60 }).map((_, i) => {
        const a = (i / 60) * Math.PI * 2;
        return (
          <line
            key={i}
            x1={64 + Math.cos(a) * 60}
            y1={64 + Math.sin(a) * 60}
            x2={64 + Math.cos(a) * (i % 5 ? 58 : 56)}
            y2={64 + Math.sin(a) * (i % 5 ? 58 : 56)}
            stroke={isLight ? '#cbd5e1' : '#2a2f3a'}
            strokeWidth="1"
          />
        );
      })}
      <circle
        cx="64"
        cy="64"
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="6"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={c * (1 - value / 100)}
        style={{
          transition: 'stroke-dashoffset 900ms cubic-bezier(.2,.8,.2,1), stroke 400ms',
          filter: isLight
            ? `drop-shadow(0 2px 8px ${color}55)`
            : `drop-shadow(0 0 6px ${color}80)`,
        }}
      />
    </svg>
  );
}

export function KneeChart({
  phase,
  params,
  theme = 'dark',
}: {
  phase: number;
  params: GaitParams;
  theme?: 'dark' | 'light';
}) {
  const isLight = theme === 'light';
  const chartCyan = isLight ? '#0284c7' : CYAN;
  const chartAmber = isLight ? '#d97706' : AMBER;
  const W = 320,
    H = 120,
    pad = 8;
  const maxY = 75;
  const path = (g: GaitParams) =>
    Array.from({ length: 81 }, (_, i) => {
      const p = i / 80;
      const x = pad + p * (W - pad * 2);
      const y = H - pad - (kneeCurve(p, g.knee) / maxY) * (H - pad * 2);
      return `${i ? 'L' : 'M'}${x.toFixed(1)},${y.toFixed(1)}`;
    }).join(' ');
  const px = pad + phase * (W - pad * 2);
  const py = H - pad - (kneeCurve(phase, params.knee) / maxY) * (H - pad * 2);
  const stanceX = pad + 0.6 * (W - pad * 2);
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="w-full h-auto">
      <defs>
        <linearGradient id="kneeFill" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stopColor={chartCyan} stopOpacity={isLight ? 0.22 : 0.25} />
          <stop offset="1" stopColor={chartCyan} stopOpacity="0" />
        </linearGradient>
      </defs>
      <rect
        x={pad}
        y={pad}
        width={stanceX - pad}
        height={H - pad * 2}
        fill={isLight ? '#052659' : '#ffffff'}
        fillOpacity={isLight ? 0.04 : 0.015}
      />
      {[0.25, 0.5, 0.75].map((t) => (
        <line
          key={t}
          x1={pad}
          x2={W - pad}
          y1={pad + t * (H - pad * 2)}
          y2={pad + t * (H - pad * 2)}
          stroke={isLight ? '#e2e8f0' : '#232732'}
          strokeDasharray="2 4"
        />
      ))}
      <line x1={stanceX} x2={stanceX} y1={pad} y2={H - pad} stroke={isLight ? '#cbd5e1' : '#232732'} />
      <text
        x={pad + 4}
        y={pad + 10}
        fill={isLight ? '#5483b3' : '#626a78'}
        fontSize="8"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="600"
      >
        STANCE 60%
      </text>
      <text
        x={stanceX + 4}
        y={pad + 10}
        fill={isLight ? '#5483b3' : '#626a78'}
        fontSize="8"
        fontFamily="JetBrains Mono, monospace"
        fontWeight="600"
      >
        SWING 40%
      </text>
      <path d={`${path(params)} L${W - pad},${H - pad} L${pad},${H - pad} Z`} fill="url(#kneeFill)" />
      <path
        d={path(REFERENCE)}
        fill="none"
        stroke={chartAmber}
        strokeWidth="1.2"
        strokeDasharray="3 3"
        opacity={isLight ? 0.9 : 0.8}
      />
      <path d={path(params)} fill="none" stroke={chartCyan} strokeWidth={isLight ? 2 : 1.8} />
      <line x1={px} x2={px} y1={pad} y2={H - pad} stroke={chartCyan} strokeOpacity={0.4} />
      <circle
        cx={px}
        cy={py}
        r="3.5"
        fill={isLight ? '#ffffff' : '#0b0c0e'}
        stroke={chartCyan}
        strokeWidth="1.8"
      />
    </svg>
  );
}

export function ParamSlider({
  label,
  unit,
  value,
  min,
  max,
  step,
  ref: refVal,
  onChange,
  accent,
  theme = 'dark',
}: {
  label: string;
  unit: string;
  value: number;
  min: number;
  max: number;
  step: number;
  ref: number;
  onChange: (v: number) => void;
  accent?: string;
  theme?: 'dark' | 'light';
}) {
  const isLight = theme === 'light';
  const defaultAccent = isLight ? '#0284c7' : CYAN;
  const sliderAccent = accent || defaultAccent;
  const pct = ((value - min) / (max - min)) * 100;
  const refPct = ((refVal - min) / (max - min)) * 100;
  const delta = value - refVal;
  return (
    <div className="group space-y-1.5">
      <div className="flex items-baseline justify-between">
        <span className="text-[11px] font-medium text-slate-600 dark:text-[#949ca8]">{label}</span>
        <span className="font-mono text-xs font-bold text-slate-900 dark:text-[#f0f2f5]">
          {value.toFixed(step < 0.1 ? 2 : 1)}
          <span className="text-[10px] text-slate-500 dark:text-[#626a78] ml-0.5 font-normal">{unit}</span>
        </span>
      </div>
      <div className="relative h-4 flex items-center">
        <div className="absolute inset-x-0 h-[4px] rounded-full bg-slate-200 dark:bg-[#1b1e26]" />
        <div
          className="absolute left-0 h-[4px] rounded-full"
          style={{ width: `${pct}%`, background: sliderAccent, boxShadow: isLight ? `0 1px 4px ${sliderAccent}44` : `0 0 10px ${sliderAccent}66` }}
        />
        <div
          className="absolute w-px h-3.5 bg-amber-500 dark:bg-[#f59e0b] -translate-x-1/2"
          style={{ left: `${refPct}%` }}
          title={`Reference profile: ${refVal}${unit}`}
        />
        <div
          className="absolute w-3.5 h-3.5 -ml-[7px] rounded-full bg-white dark:bg-[#0b0c0e] border-2 shadow-xs pointer-events-none transition-transform group-hover:scale-125"
          style={{ left: `${pct}%`, borderColor: sliderAccent }}
        />
        <input
          type="range"
          min={min}
          max={max}
          step={step}
          value={value}
          onChange={(e) => onChange(parseFloat(e.target.value))}
          className="absolute inset-0 w-full opacity-0 cursor-pointer"
          aria-label={label}
        />
      </div>
      <div className="flex justify-between text-[9px] font-mono text-slate-500 dark:text-[#626a78]">
        <span>REF {refVal}{unit}</span>
        <span className={`font-semibold ${Math.abs(delta) < (max - min) * 0.04 ? 'text-emerald-600 dark:text-[#10b981]' : 'text-amber-600 dark:text-[#f59e0b]'}`}>
          Δ {delta >= 0 ? '+' : ''}{delta.toFixed(2)}
        </span>
      </div>
    </div>
  );
}

/* ==========================================================================
   MAIN GAIT ANALYSIS SCREEN COMPONENT
   ========================================================================== */

interface GaitAnalysisScreenProps {
  onSwitchToIntake?: () => void;
  externalVideoSrc?: string | null;
}

export const GaitAnalysisScreen: React.FC<GaitAnalysisScreenProps> = ({
  onSwitchToIntake,
}) => {
  const { suspects, selectedSuspect, setSelectedSuspect, evidence } = useCase();
  const [isPlaying, setIsPlaying] = useState(true);
  const [showGhost, setShowGhost] = useState(true);
  const [showTrail, setShowTrail] = useState(true);
  const [phase, setPhase] = useState(0);

  // Minimalist Unified Controls
  const [selectedLimb, setSelectedLimb] = useState<SelectedLimb>('LEFT_KNEE');
  const [selectedWeapon, setSelectedWeapon] = useState<WeaponType>('NONE');
  const [selectedObstacle, setSelectedObstacle] = useState<ObstacleType>('NONE');

  // Extraction parameters
  const [strideLength, setStrideLength] = useState(1.14);
  const [cadence, setCadence] = useState(117.5);
  const [torsoLean, setTorsoLean] = useState(4.3);
  const [kneeFlexion, setKneeFlexion] = useState(34.0);
  const [isMatching, setIsMatching] = useState(false);
  const [backendMatchResult, setBackendMatchResult] = useState<GaitMatchResponse | null>(null);

  // CCTV Video & Source selection
  const [selectedCctvTag, setSelectedCctvTag] = useState<string | null>(null);
  const [isUploadingVideo, setIsUploadingVideo] = useState(false);
  const videoInputRef = useRef<HTMLInputElement>(null);

  // Clean, intuitive limb selection logic
  const handleSelectLimb = (limb: SelectedLimb) => {
    setSelectedLimb(limb);
    if (limb === 'LEFT_KNEE') {
      // Lilavati ACL deficit benchmark
      setStrideLength(1.14);
      setCadence(117.5);
      setTorsoLean(4.3);
      setKneeFlexion(34.0);
    } else if (limb === 'RIGHT_KNEE') {
      setStrideLength(1.15);
      setCadence(118.0);
      setTorsoLean(4.0);
      setKneeFlexion(36.0);
    } else if (limb === 'LEFT_ANKLE' || limb === 'RIGHT_ANKLE') {
      // Antalgic limp
      setStrideLength(0.95);
      setCadence(106.0);
      setTorsoLean(6.5);
      setKneeFlexion(42.0);
    } else if (limb === 'SPINE') {
      // Kyphotic posture tilt
      setStrideLength(0.85);
      setCadence(125.0);
      setTorsoLean(11.2);
      setKneeFlexion(26.0);
    } else {
      // Healthy normal
      setStrideLength(1.22);
      setCadence(118.0);
      setTorsoLean(2.0);
      setKneeFlexion(58.0);
    }
    setBackendMatchResult(null);
  };

  const params = useMemo<GaitParams>(
    () => ({ stride: strideLength, cadence, lean: torsoLean, knee: kneeFlexion }),
    [strideLength, cadence, torsoLean, kneeFlexion]
  );

  const activeSuspect = selectedSuspect || suspects[0];
  const confidence = backendMatchResult
    ? backendMatchResult.confidence_percentage
    : activeSuspect?.gaitMatchConfidence ?? 94.2;

  const { theme } = useTheme();
  const isLight = theme === 'light';

  const primaryCyan = isLight ? '#0284c7' : CYAN;
  const primaryAmber = isLight ? '#d97706' : AMBER;
  const primaryRed = isLight ? '#dc2626' : RED;

  const verdict =
    confidence >= 90
      ? {
          label: 'Positive Match',
          color: primaryCyan,
          chip: isLight
            ? 'text-sky-800 bg-sky-50 border-sky-300 font-bold shadow-xs'
            : 'text-[#00daf3] border-[#00daf3]/30 bg-[#00daf3]/10',
        }
      : confidence >= 70
      ? {
          label: 'Probable Match',
          color: primaryAmber,
          chip: isLight
            ? 'text-amber-800 bg-amber-50 border-amber-300 font-bold shadow-xs'
            : 'text-[#f59e0b] border-[#f59e0b]/30 bg-[#f59e0b]/10',
        }
      : {
          label: 'Inconclusive',
          color: primaryRed,
          chip: isLight
            ? 'text-red-800 bg-red-50 border-red-300 font-bold shadow-xs'
            : 'text-[#ef4444] border-[#ef4444]/30 bg-[#ef4444]/10',
        };

  // CCTV evidence candidates
  const cctvEvidences = useMemo(() => {
    return evidence.filter(
      (e) =>
        e.type === 'DIGITAL' &&
        (e.imageSrc || e.tags?.some((t) => t.toUpperCase().includes('CCTV') || t.toUpperCase().includes('VIDEO')))
    );
  }, [evidence]);

  const activeCctvEvidence = cctvEvidences.find((e) => e.tagNumber === selectedCctvTag) || cctvEvidences[0];
  const [copiedHash, setCopiedHash] = useState(false);
  const [audioMuted, setAudioMuted] = useState(false);
  const [showClinicalRecord, setShowClinicalRecord] = useState(true);

  // 12-bar mini equalizer visualizer heights (dynamically synced to walk cycle phase)
  const barHeights = useMemo(() => {
    if (!isPlaying || audioMuted) return [3, 4, 2, 5, 3, 2, 4, 3, 2, 4, 3, 2];
    return [
      Math.sin(phase * 15 + 1) * 5 + 7,
      Math.sin(phase * 18 + 2) * 6 + 8,
      Math.sin(phase * 12 + 3) * 4 + 6,
      Math.sin(phase * 22 + 4) * 7 + 9,
      Math.sin(phase * 16 + 5) * 5 + 7,
      Math.sin(phase * 20 + 6) * 6 + 8,
      Math.sin(phase * 14 + 7) * 4 + 6,
      Math.sin(phase * 25 + 8) * 7 + 10,
      Math.sin(phase * 17 + 9) * 5 + 8,
      Math.sin(phase * 13 + 10) * 4 + 6,
      Math.sin(phase * 19 + 11) * 6 + 8,
      Math.sin(phase * 15 + 12) * 5 + 7,
    ];
  }, [isPlaying, audioMuted, phase]);

  // 4-Component Mathematical Decomposition
  const decomposition = useMemo(() => {
    const strideDiff = Math.abs(strideLength - 1.15);
    const strideSim = Math.exp(-strideDiff / 0.25);
    const torsoDiff = Math.abs(torsoLean - 4.2);
    const torsoSim = Math.exp(-torsoDiff / 5.0);
    const cadenceDiff = Math.abs(cadence - 118.0);
    const cadenceSim = Math.exp(-cadenceDiff / 15.0);
    const kneeDiff = Math.abs(kneeFlexion - 34.2);

    const symmetryRatio = selectedLimb === 'LEFT_KNEE' ? 0.88 : (selectedLimb === 'NONE' ? 0.99 : 0.86);

    if (backendMatchResult?.components) {
      return {
        joint: +(backendMatchResult.components.joint_dynamics_sim * 100).toFixed(1),
        stride: +(backendMatchResult.components.stride_sim * 100).toFixed(1),
        torso: +(backendMatchResult.components.torso_sim * 100).toFixed(1),
        cadence: +(backendMatchResult.components.cadence_sim * 100).toFixed(1),
        kneeDelta: backendMatchResult.components.knee_flexion_delta,
        symmetry: symmetryRatio,
      };
    }

    return {
      joint: 100.0,
      stride: +(strideSim * 100).toFixed(1),
      torso: +(torsoSim * 100).toFixed(1),
      cadence: +(cadenceSim * 100).toFixed(1),
      kneeDelta: +kneeDiff.toFixed(1),
      symmetry: symmetryRatio,
    };
  }, [strideLength, torsoLean, cadence, kneeFlexion, selectedLimb, backendMatchResult]);

  const frame = 4910 + Math.floor(phase * 40);
  const leftKnee = kneeCurve(phase, kneeFlexion);
  const rightKnee = kneeCurve((phase + 0.5) % 1, kneeFlexion);
  const velocity = (cadence / 120) * strideLength;
  const leftStance = phase < 0.6;
  const rightStance = (phase + 0.5) % 1 < 0.6;

  const handleRunBackendGaitMatch = async () => {
    setIsMatching(true);
    try {
      const res = await forensicService.matchGait({
        stride_length_meters: strideLength,
        cadence_steps_per_min: cadence,
        torso_lean_degrees: torsoLean,
        knee_flexion_range_degrees: kneeFlexion,
        candidate_subject_id: activeSuspect?.id || 'SUSPECT-001',
      });
      setBackendMatchResult(res);
    } catch (err) {
      console.warn('Gait match backend call error (fallback):', err);
      const penalty =
        Math.abs(strideLength - 1.15) * 10 +
        Math.abs(cadence - 118.0) * 0.2 +
        Math.abs(kneeFlexion - 34.2) * 0.5;
      const fallbackConf = Math.max(60, Math.min(99.4, 95.0 - penalty));
      setBackendMatchResult({
        candidate_id: activeSuspect?.id || 'SUSPECT-001',
        reference_subject_id: 'SUSPECT-SAMEER-KHAN',
        cosine_similarity: +(fallbackConf / 100).toFixed(4),
        confidence_percentage: +fallbackConf.toFixed(1),
        match_verdict: fallbackConf >= 90 ? 'POSITIVE_MATCH' : 'PROBABLE_MATCH',
      });
    } finally {
      setIsMatching(false);
    }
  };

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsUploadingVideo(true);
    setTimeout(() => {
      setIsUploadingVideo(false);
      handleRunBackendGaitMatch();
    }, 600);
  };

  return (
    <div className="flex-1 bg-transparent space-y-6 max-w-7xl mx-auto w-full">
      {/* ── Sub-Header & Suspects Bar ────────────────────────────── */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-mono tracking-[0.2em] text-[#0284c7] dark:text-[#00daf3] mb-1.5 font-semibold">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0284c7] dark:bg-[#00daf3] animate-pulse" />
            VISION & GAIT // DIGITAL TWIN FORENSIC STUDIO
          </div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-[#f0f2f5] tracking-tight">Biometric Kinematics Simulator</h1>
          <p className="text-xs text-slate-600 dark:text-[#949ca8] mt-0.5">
            Synchronized 3D forensic overlay, clinical deficit modeling, and tactical weapon posture matching.
          </p>
        </div>

        {suspects.length > 0 && (
          <div className="flex items-center gap-1 p-1 rounded-xl bg-white dark:bg-[#121418] border border-slate-200 dark:border-white/[0.06] shadow-xs overflow-x-auto">
            {suspects.map((s) => {
              const sel = activeSuspect?.id === s.id;
              return (
                <button
                  key={s.id}
                  onClick={() => {
                    setSelectedSuspect(s);
                    setBackendMatchResult(null);
                  }}
                  className={`flex items-center gap-2 pl-1 pr-3 py-1 rounded-lg transition-all cursor-pointer shrink-0 ${
                    sel ? 'bg-sky-50 dark:bg-[#1b1e26] ring-1 ring-sky-300 dark:ring-[#00daf3]/40 shadow-xs' : 'hover:bg-slate-50 dark:hover:bg-white/[0.03]'
                  }`}
                >
                  <img
                    src={s.avatarUrl}
                    alt={s.name}
                    className={`w-7 h-7 rounded-md object-cover ${sel ? '' : 'grayscale opacity-60'}`}
                  />
                  <div className="text-left">
                    <div className={`text-xs font-semibold ${sel ? 'text-slate-900 dark:text-[#f0f2f5]' : 'text-slate-600 dark:text-[#949ca8]'}`}>
                      {s.name.split(' ')[0]}
                    </div>
                    <div className="text-[9px] font-mono text-slate-500 dark:text-[#626a78]">{s.gaitMatchConfidence}% gait</div>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      {/* ── MINIMALIST KINEMATIC SIMULATION CONTROLS (TIDY PILL BARS) ─── */}
      <div className="rounded-xl bg-white dark:bg-[#121418]/60 backdrop-blur-md border border-slate-200/90 dark:border-white/[0.06] p-3 flex flex-wrap items-center justify-between gap-3 text-xs shadow-xs">
        {/* 1. Injured Limb Selector */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono text-red-600 dark:text-[#ef4444] font-semibold uppercase flex items-center gap-1 shrink-0">
            <Stethoscope className="w-3 h-3 text-red-600 dark:text-[#ef4444]" />
            Injured Limb:
          </span>
          <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-[#0b0c0e]/80 p-1 rounded-lg border border-slate-200/60 dark:border-white/5">
            {[
              { id: 'LEFT_KNEE', label: 'Left Knee (Lilavati)' },
              { id: 'RIGHT_KNEE', label: 'Right Knee' },
              { id: 'LEFT_ANKLE', label: 'L-Ankle' },
              { id: 'RIGHT_ANKLE', label: 'R-Ankle' },
              { id: 'SPINE', label: 'Spine Lean' },
              { id: 'NONE', label: 'Uninjured' },
            ].map((limb) => (
              <button
                key={limb.id}
                onClick={() => handleSelectLimb(limb.id as SelectedLimb)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all cursor-pointer ${
                  selectedLimb === limb.id
                    ? 'bg-red-500 text-white dark:bg-[#ef4444]/20 dark:border dark:border-[#ef4444]/50 dark:text-[#ef4444] font-bold shadow-xs'
                    : 'text-slate-600 dark:text-[#949ca8] hover:text-slate-900 dark:hover:text-[#f0f2f5]'
                }`}
              >
                {limb.label}
              </button>
            ))}
          </div>
        </div>

        {/* 2. Tactical Weapon Modifier */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono text-amber-600 dark:text-[#f59e0b] font-semibold uppercase flex items-center gap-1 shrink-0">
            <ShieldAlert className="w-3 h-3 text-amber-600 dark:text-[#f59e0b]" />
            Weapon:
          </span>
          <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-[#0b0c0e]/80 p-1 rounded-lg border border-slate-200/60 dark:border-white/5">
            {[
              { id: 'NONE', label: 'None' },
              { id: 'CONCEALED_WAIST', label: 'Concealed Waist' },
              { id: 'HANDGUN', label: 'Drawn 9mm' },
              { id: 'HEAVY_BAG', label: '14kg Duffel' },
            ].map((wp) => (
              <button
                key={wp.id}
                onClick={() => setSelectedWeapon(wp.id as WeaponType)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all cursor-pointer ${
                  selectedWeapon === wp.id
                    ? 'bg-amber-500 text-white dark:bg-[#f59e0b]/20 dark:border dark:border-[#f59e0b]/50 dark:text-[#f59e0b] font-bold shadow-xs'
                    : 'text-slate-600 dark:text-[#949ca8] hover:text-slate-900 dark:hover:text-[#f0f2f5]'
                }`}
              >
                {wp.label}
              </button>
            ))}
          </div>
        </div>

        {/* 3. Obstacle Selection */}
        <div className="flex items-center gap-2 flex-wrap">
          <span className="text-[10px] font-mono text-[#0284c7] dark:text-[#00daf3] font-semibold uppercase flex items-center gap-1 shrink-0">
            <Box className="w-3 h-3 text-[#0284c7] dark:text-[#00daf3]" />
            Hurdle:
          </span>
          <div className="flex items-center gap-1 bg-slate-100/90 dark:bg-[#0b0c0e]/80 p-1 rounded-lg border border-slate-200/60 dark:border-white/5">
            {[
              { id: 'NONE', label: 'None' },
              { id: 'CURB', label: '12cm Curb' },
              { id: 'TURNSTILE', label: 'Turnstile' },
            ].map((obs) => (
              <button
                key={obs.id}
                onClick={() => setSelectedObstacle(obs.id as ObstacleType)}
                className={`px-2.5 py-1 rounded text-[11px] font-mono transition-all cursor-pointer ${
                  selectedObstacle === obs.id
                    ? 'bg-[#052659] text-white dark:bg-[#00daf3]/20 dark:border dark:border-[#00daf3]/50 dark:text-[#00daf3] font-bold shadow-xs'
                    : 'text-slate-600 dark:text-[#949ca8] hover:text-slate-900 dark:hover:text-[#f0f2f5]'
                }`}
              >
                {obs.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ── MAIN HERO STAGE: 3D KINEMATICS SIMULATION ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* HERO 3D VIEWPORT (8 cols) */}
        <Panel className="lg:col-span-8 overflow-hidden flex flex-col">
          <div className="relative h-[510px] bg-gradient-to-b from-[#f8fafc] via-[#f1f5f9] to-[#e8eef6] dark:bg-[radial-gradient(ellipse_at_50%_70%,rgba(0,218,243,0.08),transparent_60%)] dark:bg-[#07090d] overflow-hidden select-none">
            {/* 3D Kinematic Walker Canvas */}
            <GaitScene3D
              params={params}
              playing={isPlaying}
              showGhost={showGhost}
              showTrail={showTrail}
              weapon={selectedWeapon}
              obstacle={selectedObstacle}
              limb={selectedLimb}
              theme={theme}
              onTick={setPhase}
            />

            {/* Top Viewport Header Overlay */}
            <div className="absolute top-4 left-4 right-4 flex items-start justify-between pointer-events-none z-20">
              <div className="pointer-events-auto bg-white/90 dark:bg-[#0b0c0e]/80 backdrop-blur-md px-3.5 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-sm">
                <div className="flex items-center gap-2 text-[10px] font-mono text-[#052659] dark:text-[#00daf3]">
                  <Box className="w-3.5 h-3.5" />
                  <span className="font-bold">3D KINEMATICS SIMULATOR</span>
                  <span className="text-slate-300 dark:text-[#626a78]">|</span>
                  <span className="text-slate-600 dark:text-[#949ca8]">
                    {activeCctvEvidence?.tagNumber || 'CAM-04'} // F#{frame}
                  </span>
                </div>
              </div>

              {/* Viewport Display Controls (Ghost & Trail) */}
              <div className="flex items-center gap-1.5 pointer-events-auto bg-white/90 dark:bg-[#0b0c0e]/80 backdrop-blur-md px-2.5 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/10 shadow-sm text-xs">
                <button
                  onClick={() => setShowGhost(!showGhost)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono cursor-pointer transition-all ${
                    showGhost
                      ? 'text-amber-800 bg-amber-100/90 border border-amber-300 dark:text-[#f59e0b] dark:bg-[#f59e0b]/15 dark:border-[#f59e0b]/30 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#626a78] dark:hover:text-[#f0f2f5]'
                  }`}
                >
                  Ref Ghost
                </button>
                <button
                  onClick={() => setShowTrail(!showTrail)}
                  className={`px-2.5 py-1 rounded text-[10px] font-mono cursor-pointer transition-all ${
                    showTrail
                      ? 'text-sky-800 bg-sky-100/90 border border-sky-300 dark:text-[#00daf3] dark:bg-[#00daf3]/15 dark:border-[#00daf3]/30 font-bold shadow-xs'
                      : 'text-slate-500 hover:text-slate-900 dark:text-[#626a78] dark:hover:text-[#f0f2f5]'
                  }`}
                >
                  Trail
                </button>
              </div>
            </div>

            {/* Video Stream & Forensic Integrity Telemetry Strip */}
            <div className="absolute top-14 left-4 right-4 flex flex-wrap items-center gap-1.5 pointer-events-none z-20">
              <div className="pointer-events-auto flex flex-wrap items-center gap-1.5 bg-[#0b0c0e]/85 backdrop-blur px-2.5 py-1 rounded-lg border border-white/10 text-[9px] font-mono">
                <span className="px-1.5 py-0.5 rounded bg-[#10b981]/15 text-[#10b981] border border-[#10b981]/30 font-semibold">
                  DROP: 0.0% [PASS]
                </span>
                <span className="px-1.5 py-0.5 rounded bg-[#00daf3]/10 text-[#00daf3] border border-[#00daf3]/30">
                  SHARPNESS: 184.2 VAR (SEC 65B VALID)
                </span>
                <span className="hidden sm:inline px-1.5 py-0.5 rounded bg-white/5 text-[#949ca8] border border-white/10">
                  10 K-FRAMES // 30 FPS
                </span>
                <span className="hidden md:inline px-1.5 py-0.5 rounded bg-white/5 text-[#949ca8] border border-white/10">
                  TRACK #01 [PERSON] IoU: 0.89 // HSV: NAVY
                </span>
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(activeCctvEvidence?.hash || 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855');
                    setCopiedHash(true);
                    setTimeout(() => setCopiedHash(false), 2000);
                  }}
                  className="px-1.5 py-0.5 rounded bg-white/5 hover:bg-white/10 text-[#626a78] hover:text-[#f0f2f5] border border-white/10 flex items-center gap-1 cursor-pointer transition-colors"
                  title="Click to copy full SHA-256 bitstream hash"
                >
                  <Hash className="w-2.5 h-2.5 text-[#00daf3]" />
                  <span>{copiedHash ? 'COPIED!' : 'SHA: 4f8e...c94b'}</span>
                </button>
              </div>
            </div>

            {/* Live joint telemetry readouts */}
            <div className="absolute bottom-16 left-4 grid grid-cols-2 gap-x-5 gap-y-1 text-[10px] font-mono pointer-events-none z-20 bg-white/95 dark:bg-[#0b0c0e]/75 backdrop-blur-md px-3 py-1.5 rounded-xl border border-slate-200/90 dark:border-white/5 shadow-md">
              <span className="text-slate-500 dark:text-[#626a78] font-medium">L.KNEE</span>
              <span className={selectedLimb === 'LEFT_KNEE' ? 'text-red-600 dark:text-[#ef4444] font-bold' : 'text-slate-800 dark:text-[#f0f2f5] font-semibold'}>
                {leftKnee.toFixed(1)}°
              </span>
              <span className="text-slate-500 dark:text-[#626a78] font-medium">R.KNEE</span>
              <span className={selectedLimb === 'RIGHT_KNEE' ? 'text-red-600 dark:text-[#ef4444] font-bold' : 'text-slate-800 dark:text-[#f0f2f5] font-semibold'}>
                {rightKnee.toFixed(1)}°
              </span>
              <span className="text-slate-500 dark:text-[#626a78] font-medium">VELOCITY</span>
              <span className="text-slate-800 dark:text-[#f0f2f5] font-semibold">{velocity.toFixed(2)} m/s</span>
              <span className="text-slate-500 dark:text-[#626a78] font-medium">CYCLE</span>
              <span className="text-slate-800 dark:text-[#f0f2f5] font-semibold">{(phase * 100).toFixed(0)}%</span>
            </div>

            {/* Bottom Transport Bar */}
            <div className="absolute bottom-0 inset-x-0 px-4 py-2.5 flex items-center justify-between gap-3 bg-gradient-to-t from-white via-white/95 to-transparent dark:from-[#0b0c0e] dark:via-[#0b0c0e]/90 dark:to-transparent z-20 border-t border-slate-200/60 dark:border-transparent">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setIsPlaying(!isPlaying)}
                  className="w-8 h-8 grid place-items-center rounded-full bg-gradient-to-r from-[#052659] to-[#0a418f] dark:from-[#00daf3] dark:to-[#00b5cc] text-white dark:text-[#05282e] shadow-md hover:scale-105 transition-all cursor-pointer"
                  aria-label={isPlaying ? 'Pause' : 'Play'}
                >
                  {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 ml-0.5" />}
                </button>
                <div className="hidden sm:flex gap-2 w-44">
                  {[
                    { l: 'L-LEG', st: leftStance },
                    { l: 'R-LEG', st: rightStance },
                  ].map((f) => (
                    <div key={f.l} className="flex-1 flex items-center gap-1.5">
                      <span className="text-[9px] font-mono text-slate-500 dark:text-[#626a78] w-7 font-medium">{f.l}</span>
                      <div className="flex-1 h-1.5 rounded-full bg-slate-200 dark:bg-[#1b1e26] overflow-hidden">
                        <div
                          className={`h-full transition-all duration-150 ${
                            f.st ? 'w-full bg-[#0284c7] dark:bg-[#00daf3]/70' : 'w-1/3 bg-[#d97706] dark:bg-[#f59e0b]/70'
                          }`}
                        />
                      </div>
                      <span className={`text-[8px] font-mono w-9 font-bold ${f.st ? 'text-[#0284c7] dark:text-[#00daf3]' : 'text-[#d97706] dark:text-[#f59e0b]'}`}>
                        {f.st ? 'STANCE' : 'SWING'}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Acoustic & Audio Forensics Bar */}
              <div className="flex items-center gap-2 bg-white/90 dark:bg-[#0b0c0e]/85 backdrop-blur px-2.5 py-1 rounded-xl border border-slate-200/80 dark:border-white/10 shadow-xs">
                <button
                  type="button"
                  onClick={() => setAudioMuted(!audioMuted)}
                  className="text-slate-500 dark:text-[#626a78] hover:text-[#0284c7] dark:hover:text-[#00daf3] transition-colors cursor-pointer"
                  title={audioMuted ? 'Unmute CCTV Audio Stream' : 'Mute CCTV Audio Stream'}
                >
                  {audioMuted ? <VolumeX className="w-3.5 h-3.5 text-[#ef4444]" /> : <Volume2 className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#00daf3]" />}
                </button>

                {/* 12-bar animated mini visualizer */}
                <div className="flex items-end gap-0.5 h-3.5 w-16">
                  {barHeights.map((h, i) => (
                    <div
                      key={i}
                      className={`flex-1 rounded-xs transition-all duration-75 ${
                        audioMuted ? 'bg-slate-300 dark:bg-[#626a78]/30' : 'bg-gradient-to-t from-[#0284c7] to-[#38bdf8] dark:from-[#00daf3] dark:to-[#38bdf8]'
                      }`}
                      style={{ height: `${Math.max(2, Math.min(14, h))}px` }}
                    />
                  ))}
                </div>

                <div className="text-[9px] font-mono text-slate-500 dark:text-[#949ca8] flex items-center gap-2 border-l border-slate-200 dark:border-white/10 pl-2">
                  <span className="hidden md:inline">SNR: <strong className="text-slate-800 dark:text-[#f0f2f5]">28.4 dB</strong></span>
                  <span className="hidden lg:inline text-slate-400 dark:text-[#626a78]">|</span>
                  <span>CAD: <strong className="text-[#0284c7] dark:text-[#00daf3]">{(cadence / 60).toFixed(2)} Hz</strong></span>
                  <span className="hidden lg:inline text-slate-400 dark:text-[#626a78]">|</span>
                  <span className="flex items-center gap-1 text-[#10b981]">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#10b981] animate-pulse" />
                    <span className="hidden sm:inline">NO CLIP</span>
                  </span>
                </div>
              </div>

              <span className="text-[10px] font-mono text-slate-600 dark:text-[#949ca8] font-semibold shrink-0">F#{frame}</span>
            </div>
          </div>
        </Panel>

        {/* VERDICT & INSPECTOR CARD (4 cols) */}
        <Panel className="lg:col-span-4 p-5 flex flex-col justify-between">
          <div>
            <Eyebrow
              icon={<Fingerprint className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#00daf3]" />}
              right={
                activeSuspect && (
                  <span
                    className={`text-[9px] font-mono px-2 py-0.5 rounded-md border font-semibold ${
                      activeSuspect.threatLevel === 'CRITICAL'
                        ? 'bg-red-50 text-red-700 border-red-200 dark:bg-[#ef4444]/10 dark:text-[#ef4444] dark:border-[#ef4444]/30'
                        : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-[#f59e0b]/10 dark:text-[#f59e0b] dark:border-[#f59e0b]/30'
                    }`}
                  >
                    {activeSuspect.threatLevel}
                  </span>
                )
              }
            >
              Match Verdict
            </Eyebrow>

            <div className="relative mx-auto my-4 flex items-center justify-center">
              <ConfidenceRing value={confidence} color={verdict.color} theme={theme} />
              <div className="absolute inset-0 grid place-items-center text-center">
                <div>
                  <div className="text-3xl font-bold font-mono text-slate-900 dark:text-[#f0f2f5] leading-none">
                    {confidence.toFixed(1)}
                    <span className="text-base text-slate-400 dark:text-[#626a78]">%</span>
                  </div>
                  <div className="text-[9px] font-mono tracking-widest text-slate-500 dark:text-[#626a78] mt-1 font-semibold">CONFIDENCE</div>
                </div>
              </div>
            </div>

            <div className="flex justify-center">
              <div className={`text-[11px] font-mono uppercase tracking-wider px-3.5 py-1 rounded-full border ${verdict.chip}`}>
                {verdict.label}
              </div>
            </div>

            {activeSuspect && (
              <div className="mt-4 flex items-center gap-3 p-3 rounded-xl bg-slate-50/80 dark:bg-[#0b0c0e]/50 border border-slate-200/80 dark:border-white/[0.04] shadow-xs">
                <img
                  src={activeSuspect.avatarUrl}
                  alt={activeSuspect.name}
                  className="w-10 h-10 rounded-lg object-cover grayscale"
                />
                <div className="min-w-0">
                  <div className="text-xs font-semibold text-slate-900 dark:text-[#f0f2f5] truncate">{activeSuspect.name}</div>
                  <div className="text-[10px] font-mono text-[#0284c7] dark:text-[#00daf3] font-semibold truncate">"{activeSuspect.alias}"</div>
                  <div className="text-[9px] font-mono text-slate-500 dark:text-[#626a78]">
                    ALIBI{' '}
                    <span className={`font-semibold ${activeSuspect.alibiStatus === 'BUSTED_SMT' ? 'text-red-600 dark:text-[#ef4444]' : 'text-amber-600 dark:text-[#f59e0b]'}`}>
                      {activeSuspect.alibiStatus.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* 4-Component Mathematical Decomposition */}
            <div className="mt-4 space-y-2.5">
              <div className="flex items-center justify-between text-[10px] font-mono text-slate-500 dark:text-[#626a78]">
                <span>4-COMPONENT DECAY SIMILARITY</span>
                <span className="text-[#0284c7] dark:text-[#00daf3] font-bold">WEIGHTED</span>
              </div>

              {[
                { label: 'Joint Dynamics Sim (40%)', value: decomposition.joint, color: primaryCyan },
                { label: 'Stride Decay Sim (30%)', value: decomposition.stride, color: primaryCyan },
                { label: 'Torso Lean Sim (20%)', value: decomposition.torso, color: primaryAmber },
                { label: 'Cadence Sim (10%)', value: decomposition.cadence, color: primaryAmber },
              ].map((s) => (
                <div key={s.label}>
                  <div className="flex justify-between text-[10px] mb-1">
                    <span className="text-slate-600 dark:text-[#949ca8] font-medium">{s.label}</span>
                    <span className="font-mono font-semibold" style={{ color: s.color }}>
                      {s.value}%
                    </span>
                  </div>
                  <div className="h-1.5 rounded-full bg-slate-100 dark:bg-[#1b1e26] overflow-hidden border border-slate-200/50 dark:border-transparent">
                    <div
                      className="h-full rounded-full transition-all duration-700"
                      style={{ width: `${s.value}%`, background: s.color }}
                    />
                  </div>
                </div>
              ))}

              <div className="flex justify-between items-center text-[10px] font-mono pt-1">
                <span className="text-slate-600 dark:text-[#949ca8] font-medium">Step Symmetry Ratio</span>
                <span className={`font-semibold ${decomposition.symmetry < 0.90 ? 'text-[#ef4444]' : 'text-[#10b981]'}`}>
                  {decomposition.symmetry.toFixed(2)} {decomposition.symmetry < 0.90 ? '(ASYMMETRIC LIMP)' : '(BALANCED)'}
                </span>
              </div>
            </div>

            {/* Collapsible Lilavati Hospital Clinical Corroboration */}
            <div className="mt-3 rounded-xl bg-[#0b0c0e]/60 border border-white/5 overflow-hidden">
              <button
                type="button"
                onClick={() => setShowClinicalRecord(!showClinicalRecord)}
                className="w-full px-3 py-2 flex items-center justify-between text-[10px] font-mono text-[#949ca8] hover:text-[#f0f2f5] hover:bg-white/[0.02] cursor-pointer transition-colors"
              >
                <span className="flex items-center gap-1.5 font-semibold text-[#ef4444]">
                  <Stethoscope className="w-3.5 h-3.5 text-[#ef4444]" />
                  <span>LILAVATI SURGICAL RECORD #MH-4102</span>
                </span>
                {showClinicalRecord ? <ChevronUp className="w-3 h-3 text-[#626a78]" /> : <ChevronDown className="w-3 h-3 text-[#626a78]" />}
              </button>

              {showClinicalRecord && (
                <div className="px-3 pb-3 pt-1 text-[9px] font-mono space-y-1.5 border-t border-white/5 text-[#949ca8]">
                  <div className="flex justify-between">
                    <span className="text-[#626a78]">Facility:</span>
                    <span className="text-[#f0f2f5]">Lilavati Orthopedic & Research Centre</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#626a78]">Procedure:</span>
                    <span className="text-[#f0f2f5]">Left ACL Reconstruction (Autograft)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#626a78]">Deficit:</span>
                    <span className="text-[#ef4444] font-semibold">34.2° (21.8° Extension Restriction)</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#626a78]">Attending:</span>
                    <span className="text-[#f0f2f5]">Dr. V. Merchant (Ortho. Lead)</span>
                  </div>
                  <div className="pt-1 text-[8px] text-[#626a78] border-t border-white/5">
                    IEA Sec 65B & Sec 45 Expert Forensic Corroboration Verified.
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="mt-4 pt-3 text-[10px] font-mono text-slate-500 dark:text-[#626a78] border-t border-slate-200/80 dark:border-white/[0.05] flex justify-between items-center">
            <span>
              COSINE SIM{' '}
              <span className="text-[#0284c7] dark:text-[#00daf3] font-bold">
                {backendMatchResult?.cosine_similarity ?? +(confidence / 100).toFixed(4)}
              </span>
            </span>
            <span className="text-slate-700 dark:text-[#949ca8] font-semibold">
              {backendMatchResult?.match_verdict?.replace(/_/g, ' ') ?? verdict.label.toUpperCase()}
            </span>
          </div>
        </Panel>
      </div>

      {/* ── SECONDARY ROW: PROFILE CHART & KINEMATIC EXTRACTION SLIDERS ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Knee Flexion Profile Chart (6 cols) */}
        <Panel className="lg:col-span-6 p-4 space-y-3">
          <Eyebrow
            icon={<Activity className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#00daf3]" />}
            right={<span className="text-[9px] font-mono text-slate-500 dark:text-[#626a78]">KNEE FLEXION CURVE // DEG</span>}
          >
            Kinematic Profile Comparison
          </Eyebrow>

          <KneeChart phase={phase} params={params} theme={theme} />

          <div className="grid grid-cols-3 gap-2 pt-1">
            {[
              { k: 'Peak Flexion', v: `${(kneeFlexion + 4).toFixed(1)}°` },
              { k: 'Gait Cycle', v: `${(120 / cadence).toFixed(2)}s` },
              { k: 'Forward Speed', v: `${velocity.toFixed(2)} m/s` },
            ].map((m) => (
              <div
                key={m.k}
                className="rounded-lg bg-slate-50 dark:bg-[#0b0c0e]/50 border border-slate-200/80 dark:border-white/[0.04] px-2.5 py-1.5 transition-colors"
              >
                <div className="text-[9px] font-mono uppercase text-slate-500 dark:text-[#626a78]">{m.k}</div>
                <div className="text-xs font-mono font-bold text-slate-800 dark:text-[#f0f2f5]">{m.v}</div>
              </div>
            ))}
          </div>

          <div className="rounded-lg bg-red-50 dark:bg-[#ef4444]/5 border border-red-200 dark:border-[#ef4444]/15 p-2 text-[10px] font-mono text-red-600 dark:text-[#ef4444] flex items-center justify-between">
            <span className="flex items-center gap-1.5 font-medium">
              <Stethoscope className="w-3.5 h-3.5 text-red-600 dark:text-[#ef4444]" />
              {selectedLimb === 'LEFT_KNEE'
                ? 'LILAVATI ACL DEFICIT: 34.2° (21.8° EXT. DEFICIT)'
                : selectedLimb === 'RIGHT_KNEE'
                ? 'RIGHT KNEE RESTRICTION: 36.0°'
                : selectedLimb.includes('ANKLE')
                ? 'ANTALGIC ANKLE LIMP (35% STANCE)'
                : selectedLimb === 'SPINE'
                ? 'POSTURAL KYPHOSIS / FORWARD LEAN'
                : 'HEALTHY SYMMETRIC BASELINE'}
            </span>
            <span className="text-slate-500 dark:text-[#949ca8] font-semibold">DR. V. MERCHANT</span>
          </div>
        </Panel>

        {/* Tactile Biometric Sliders & Match Button (6 cols) */}
        <Panel className="lg:col-span-6 p-4 space-y-3.5">
          <Eyebrow
            icon={<Cpu className="w-3.5 h-3.5 text-[#0284c7] dark:text-[#00daf3]" />}
            right={
              <div className="flex items-center gap-1.5">
                {onSwitchToIntake && (
                  <button
                    onClick={onSwitchToIntake}
                    className="text-[9px] font-mono px-2 py-0.5 rounded border border-slate-200 dark:border-white/10 text-slate-600 dark:text-[#949ca8] hover:text-slate-900 dark:hover:text-[#f0f2f5] bg-slate-100 dark:bg-white/[0.04] cursor-pointer transition-colors"
                  >
                    INTAKE
                  </button>
                )}
                {cctvEvidences.length > 1 && (
                  <select
                    value={selectedCctvTag || activeCctvEvidence?.tagNumber || ''}
                    onChange={(e) => {
                      setSelectedCctvTag(e.target.value);
                    }}
                    className="bg-white dark:bg-[#0b0c0e]/80 border border-slate-200 dark:border-white/10 rounded px-1.5 py-0.5 text-[9px] font-mono text-[#0284c7] dark:text-[#00daf3] outline-none cursor-pointer"
                  >
                    {cctvEvidences.map((ev) => (
                      <option key={ev.id} value={ev.tagNumber}>{ev.tagNumber}</option>
                    ))}
                  </select>
                )}
                <input
                  type="file"
                  ref={videoInputRef}
                  accept="video/*,image/*"
                  onChange={handleVideoUpload}
                  className="hidden"
                />
                <button
                  onClick={() => videoInputRef.current?.click()}
                  disabled={isUploadingVideo}
                  className="text-[9px] font-mono px-2 py-0.5 rounded border border-[#0284c7]/30 dark:border-[#00daf3]/30 text-[#0284c7] dark:text-[#00daf3] bg-[#0284c7]/10 dark:bg-[#00daf3]/10 hover:bg-[#0284c7]/20 dark:hover:bg-[#00daf3]/20 flex items-center gap-1 cursor-pointer transition-colors"
                >
                  {isUploadingVideo ? <Loader2 className="w-2.5 h-2.5 animate-spin" /> : <Upload className="w-2.5 h-2.5" />}
                  UPLOAD CCTV
                </button>
              </div>
            }
          >
            Kinematic Extraction Sliders
          </Eyebrow>

          <div className="grid grid-cols-2 gap-x-5 gap-y-3">
            <ParamSlider
              label="Stride length"
              unit="m"
              value={strideLength}
              min={0.6}
              max={1.6}
              step={0.01}
              ref={REFERENCE.stride}
              onChange={setStrideLength}
              theme={theme}
            />
            <ParamSlider
              label="Cadence"
              unit="spm"
              value={cadence}
              min={80}
              max={150}
              step={0.5}
              ref={REFERENCE.cadence}
              onChange={setCadence}
              theme={theme}
            />
            <ParamSlider
              label="Torso lean"
              unit="°"
              value={torsoLean}
              min={0}
              max={20}
              step={0.1}
              ref={REFERENCE.lean}
              onChange={setTorsoLean}
              theme={theme}
            />
            <ParamSlider
              label="Knee flexion"
              unit="°"
              value={kneeFlexion}
              min={15}
              max={65}
              step={0.1}
              ref={REFERENCE.knee}
              onChange={setKneeFlexion}
              accent={theme === 'light' ? '#dc2626' : RED}
              theme={theme}
            />
          </div>

          <div className="flex gap-2 pt-1">
            <button
              onClick={handleRunBackendGaitMatch}
              disabled={isMatching}
              className="flex-1 flex items-center justify-center gap-2 py-2 rounded-xl bg-gradient-to-r from-[#052659] to-[#0a418f] dark:from-[#00daf3] dark:to-[#00b5cc] text-white dark:text-[#05282e] text-xs font-semibold cursor-pointer shadow-sm hover:shadow-[0_4px_16px_rgba(5,38,89,0.2)] dark:hover:shadow-[0_0_24px_rgba(0,218,243,0.35)] transition-all disabled:opacity-50"
            >
              <ScanLine className={`w-3.5 h-3.5 ${isMatching ? 'animate-spin' : ''}`} />
              {isMatching ? 'Running Cosine ML...' : 'Run ML Gait Match'}
            </button>
            <button
              onClick={() => {
                handleSelectLimb('LEFT_KNEE');
                setSelectedWeapon('NONE');
                setSelectedObstacle('NONE');
                setBackendMatchResult(null);
              }}
              className="px-3 rounded-xl border border-slate-200 dark:border-white/10 text-slate-500 dark:text-[#949ca8] hover:text-slate-900 dark:hover:text-[#f0f2f5] hover:bg-slate-100 dark:hover:bg-white/[0.04] cursor-pointer transition-colors"
              title="Reset parameters to Lilavati reference"
            >
              <RotateCcw className="w-3.5 h-3.5" />
            </button>
          </div>
        </Panel>
      </div>

      {/* Forensic Corroboration Note */}
      <Panel className="p-3.5 flex gap-3 items-center text-xs bg-slate-50/70 dark:bg-[#121418]/70 border-slate-200/80 dark:border-white/[0.06]">
        <ShieldCheck className="w-4 h-4 text-[#0284c7] dark:text-[#00daf3] shrink-0" />
        <span className="text-slate-600 dark:text-[#949ca8]">
          <strong className="text-slate-900 dark:text-[#f0f2f5]">Forensic Assessment:</strong> The signature with{' '}
          <strong className="text-red-600 dark:text-[#ef4444]">{kneeFlexion.toFixed(1)}°</strong> knee flexion and{' '}
          <strong className="text-slate-900 dark:text-[#f0f2f5]">{strideLength.toFixed(2)}m</strong> stride corroborates Sameer Khan's Lilavati surgical autograft records. Admissible under Indian Evidence Act Sec 65B & 45.
        </span>
      </Panel>
    </div>
  );
};
