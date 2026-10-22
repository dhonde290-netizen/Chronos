/**
 * Frontend forensic and vision analysis service connecting to Project CHRONOS REST APIs.
 */
import { apiClient } from '../lib/apiClient';

export interface PhotoDetection {
  label: string;
  confidence: number;
  bounding_box: [number, number, number, number];
  color_attribute?: string;
  class_id?: number;
}

export interface PhotoForensicMetadata {
  sha256_hash: string;
  file_size_bytes: number;
  width: number;
  height: number;
  aspect_ratio: number;
  blur_laplacian_variance: number;
  is_blurry: boolean;
  camera_make?: string;
  camera_model?: string;
  datetime_original?: string;
  iso?: number;
  focal_length_mm?: number;
  gps_coordinates?: {
    latitude: number;
    longitude: number;
  };
  mean_brightness?: number;
  contrast_rms?: number;
  clahe_boost_percent?: number;
  tamper_status?: string;
}

export interface PhotoForensicResponse {
  status: string;
  evidence_tag: string;
  sha256_hash: string;
  metadata: PhotoForensicMetadata;
  detections: PhotoDetection[];
  total_detections: number;
  thumbnail_base64?: string;
  merkle_root?: string;
}

export interface VideoSighting {
  timestamp_sec: number;
  label: string;
  confidence: number;
  bounding_box: [number, number, number, number];
  color_label?: string;
  frame_index: number;
}

export interface EntityTrajectory {
  track_id: number;
  label: string;
  dominant_color?: string;
  start_time_sec: number;
  end_time_sec: number;
  sightings_count: number;
  avg_confidence: number;
  bounding_boxes: Array<{
    frame_index: number;
    timestamp_sec: number;
    bounding_box: [number, number, number, number];
    color?: string;
  }>;
  gait_profile?: Record<string, any>;
}

export interface VideoForensicResponse {
  status: string;
  evidence_tag: string;
  camera_id: string;
  total_keyframes: number;
  total_sightings: number;
  sightings: VideoSighting[];
  trajectories?: EntityTrajectory[];
  integrity?: {
    is_valid: boolean;
    drop_frame_rate: number;
    avg_frame_brightness: number;
    avg_laplacian_sharpness: number;
    tampering_detected: boolean;
  };
  audio_forensics?: {
    audio_track_detected: boolean;
    decibel_noise_floor_db: number;
    snr_db: number;
    peak_amplitude_db: number;
    acoustic_cadence_hz: number;
    microphone_clipping: boolean;
    frequency_bandwidth_hz: number;
  };
  gait_profile?: Record<string, any>;
  sha256_hash: string;
  thumbnail_base64?: string;
  merkle_root?: string;
}

export interface GaitMatchRequest {
  stride_length_meters: number;
  cadence_steps_per_min: number;
  torso_lean_degrees: number;
  knee_flexion_range_degrees: number;
  step_symmetry_ratio?: number;
  candidate_subject_id?: string;
}

export interface GaitMatchResponse {
  candidate_id: string;
  reference_subject_id: string;
  cosine_similarity: number;
  confidence_percentage: number;
  match_verdict: 'POSITIVE_MATCH' | 'PROBABLE_MATCH' | 'INCONCLUSIVE';
  components?: {
    joint_dynamics_sim: number;
    stride_sim: number;
    torso_sim: number;
    cadence_sim: number;
    knee_flexion_delta: number;
  };
  corroborating_record?: {
    suspect_name: string;
    hospital_record_id: string;
    medical_facility: string;
    procedure: string;
    diagnostic_flexion: string;
    matching_rationale: string;
  };
}

export const forensicService = {
  /**
   * Upload and analyze a crime scene photo through PhotoForensicEngine and YOLO11n.
   */
  async uploadPhoto(
    caseNumber: string,
    file: File,
    options?: {
      description?: string;
      location?: string;
      enhanceLighting?: boolean;
    }
  ): Promise<PhotoForensicResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('case_number', caseNumber);
    if (options?.description) formData.append('description', options.description);
    if (options?.location) formData.append('location', options.location);
    if (options?.enhanceLighting) formData.append('enhance_lighting', 'true');

    return apiClient.fetch<PhotoForensicResponse>('/evidence/photo', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Upload and analyze CCTV video footage through VideoFrameExtractor and ForensicObjectDetector.
   */
  async uploadVideo(
    caseNumber: string,
    file: File,
    options?: {
      cameraId?: string;
      description?: string;
      location?: string;
      nKeyframes?: number;
    }
  ): Promise<VideoForensicResponse> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('case_number', caseNumber);
    if (options?.cameraId) formData.append('camera_id', options.cameraId);
    if (options?.description) formData.append('description', options.description);
    if (options?.location) formData.append('location', options.location);
    if (options?.nKeyframes) formData.append('n_keyframes', options.nKeyframes.toString());

    return apiClient.fetch<VideoForensicResponse>('/evidence/video', {
      method: 'POST',
      body: formData,
    });
  },

  /**
   * Request biometric kinematic gait matching against enrolled reference suspects.
   */
  async matchGait(req: GaitMatchRequest): Promise<GaitMatchResponse> {
    return apiClient.post<GaitMatchResponse>('/evidence/gait-match', req);
  },

  /**
   * Fetch chronological timeline derived from K-Way Min-Heap.
   */
  async getTimeline(): Promise<any[]> {
    return apiClient.get<any[]>('/evidence/timeline');
  },

  /**
   * Fetch Heterogeneous Temporal Crime Graph (HT-FG).
   */
  async getCrimeGraph(): Promise<any> {
    return apiClient.get<any>('/evidence/graph');
  },

  /**
   * Fetch causal trajectory reconstruction with physics blindspot interpolation.
   */
  async getCausalTrajectory(interpolateBlindspots = true): Promise<any[]> {
    return apiClient.get<any[]>(`/evidence/trajectory?interpolate_blindspots=${interpolateBlindspots}`);
  },

  /**
   * Fetch 100% grounded GraphRAG context for case copilot.
   */
  async getGraphRAGContext(caseNumber: string): Promise<any> {
    return apiClient.get<any>(`/evidence/graphrag-context/${encodeURIComponent(caseNumber)}`);
  },
};
