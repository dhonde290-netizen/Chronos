/**
 * Frontend forensic and vision analysis service connecting to Project CHRONOS REST APIs.
 */
import { apiClient, API_ORIGIN } from '../lib/apiClient';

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

export interface CustodyTransferPayload {
  to_state: string;
  destination?: string;
  notes?: string;
  court_order_reference?: string;
  ecdsa_signature?: string;
}

let suspectApiSupported: boolean | null = null;
let suspectCheckPromise: Promise<boolean> | null = null;

async function checkSuspectSupport(): Promise<boolean> {
  if (suspectApiSupported !== null) return suspectApiSupported;
  if (!suspectCheckPromise) {
    suspectCheckPromise = (async () => {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 10000);
      try {
        const res = await fetch(`${API_ORIGIN}/openapi.json`, { signal: controller.signal });
        if (res.ok) {
          const spec = await res.json();
          const hasRoute = Boolean(spec?.paths && Object.keys(spec.paths).some((p: string) => p.includes('/suspects')));
          suspectApiSupported = hasRoute;
          return hasRoute;
        }
        if (res.status === 404) {
          suspectApiSupported = false;
          return false;
        }
      } catch {
        // Transient network/timeout error while backend wakes up: do not lock support to false.
      } finally {
        window.clearTimeout(timer);
        suspectCheckPromise = null;
      }
      return false;
    })();
  }
  return suspectCheckPromise;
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
   * Ingest physical weapon evidence directly into database.
   */
  async ingestWeapon(data: {
    case_number: string;
    evidence_tag: string;
    description: string;
    weapon_type: string;
    caliber?: string;
    serial_number?: string;
    registered_owner?: string;
    tamper_bag_barcode?: string;
    gps_latitude?: number;
    gps_longitude?: number;
  }): Promise<any> {
    return apiClient.post('/evidence/weapon', data);
  },

  /**
   * Ingest biological DNA evidence with cold-chain parameters into database.
   */
  async ingestDNA(data: {
    case_number: string;
    evidence_tag: string;
    description: string;
    sample_type: string;
    donor_classification?: string;
    codis_match_id?: string;
    cold_chain_temp_celsius?: number;
    tamper_bag_barcode?: string;
    gps_latitude?: number;
    gps_longitude?: number;
  }): Promise<any> {
    return apiClient.post('/evidence/dna', data);
  },

  /**
   * Ingest generic physical evidence into database.
   */
  async ingestPhysical(data: {
    case_number: string;
    evidence_tag: string;
    description: string;
    tamper_bag_barcode?: string;
    gps_latitude?: number;
    gps_longitude?: number;
    serial_number?: string;
    weight_grams?: number;
  }): Promise<any> {
    return apiClient.post('/evidence/physical', data);
  },

  /**
   * Ingest document evidence (autopsy reports, certificates) into database.
   */
  async ingestDocument(data: {
    case_number: string;
    evidence_tag: string;
    description: string;
    document_title: string;
    page_count?: number;
    author_alleged?: string;
    contains_handwriting?: boolean;
    tamper_bag_barcode?: string;
    gps_latitude?: number;
    gps_longitude?: number;
  }): Promise<any> {
    return apiClient.post('/evidence/document', data);
  },

  /**
   * Record a formal chain-of-custody transfer in the PostgreSQL database.
   */
  async transferCustody(evidenceTag: string, transfer: CustodyTransferPayload): Promise<any> {
    return apiClient.post(`/evidence/${encodeURIComponent(evidenceTag)}/custody-transfer`, transfer);
  },

  /**
   * Retrieve all evidence registered under a case directly from PostgreSQL.
   */
  async getCaseEvidence(caseNumber: string): Promise<any[]> {
    try {
      return await apiClient.get<any[]>(`/evidence/case/${encodeURIComponent(caseNumber)}`);
    } catch {
      return [];
    }
  },

  /**
   * Retrieve a specific evidence item by tag from the database.
   */
  async getEvidenceItem(evidenceTag: string): Promise<any> {
    return apiClient.get<any>(`/evidence/item/${encodeURIComponent(evidenceTag)}`);
  },

  /**
   * Retrieve the complete immutable chain-of-custody ledger for an evidence item.
   */
  async getCustodyLedger(evidenceTag: string): Promise<any[]> {
    return apiClient.get<any[]>(`/evidence/item/${encodeURIComponent(evidenceTag)}/custody`);
  },

  /**
   * Retrieve chronologically sorted timeline for a case directly from PostgreSQL.
   */
  async getCaseTimeline(caseNumber: string): Promise<any[]> {
    try {
      return await apiClient.get<any[]>(`/evidence/timeline/${encodeURIComponent(caseNumber)}`);
    } catch {
      return [];
    }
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
   * Manually ingest a timeline event directly into PostgreSQL.
   */
  async createTimelineEvent(data: {
    case_number: string;
    title: string;
    event_type?: string;
    description: string;
    source_ref?: string;
    location?: string;
    confidence?: number;
    timestamp_epoch?: number;
  }): Promise<any> {
    return apiClient.post('/evidence/timeline-event', data);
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

  /**
   * List all cases registered in PostgreSQL.
   */
  async listCases(): Promise<any[]> {
    return apiClient.get<any[]>('/cases/');
  },

  /**
   * Get single case by case number from PostgreSQL.
   */
  async getCase(caseNumber: string): Promise<any> {
    return apiClient.get<any>(`/cases/${encodeURIComponent(caseNumber)}`);
  },

  /**
   * Register a new case in PostgreSQL.
   */
  async createCase(data: {
    case_number: string;
    title: string;
    incident_type?: string;
    description?: string;
    lead_investigator_id?: string;
    incident_location?: Record<string, any>;
  }): Promise<any> {
    return apiClient.post('/cases/', data);
  },

  async listCaseSuspects(caseNumber: string): Promise<any[]> {
    const isSupported = await checkSuspectSupport();
    if (!isSupported) {
      return [];
    }
    try {
      return await apiClient.get<any[]>(`/cases/${encodeURIComponent(caseNumber)}/suspects`);
    } catch {
      return [];
    }
  },

  async saveCaseSuspect(caseNumber: string, suspect: import('../types/forensic').Suspect): Promise<any> {
    const isSupported = await checkSuspectSupport();
    if (!isSupported) {
      return suspect;
    }
    return apiClient.put(`/cases/${encodeURIComponent(caseNumber)}/suspects/${encodeURIComponent(suspect.id)}`, suspect);
  },

  async deleteCaseSuspect(caseNumber: string, suspectId: string): Promise<void> {
    const isSupported = await checkSuspectSupport();
    if (!isSupported) {
      return;
    }
    await apiClient.delete(`/cases/${encodeURIComponent(caseNumber)}/suspects/${encodeURIComponent(suspectId)}`);
  },
};
