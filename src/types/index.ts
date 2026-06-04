export interface SurveyCheckRequest {
  latitude: number;
  longitude: number;
  radius?: number;
}

export interface SurveyPhoto {
  url: string;
}

export interface NearbyCheckResult {
  exists: boolean;
  distance?: number;
  survey?: {
    id: number;
    volunteerName: string | null;
    familyHeadName: string | null;
    surveyedAt: string | null;
    notes: string | null;
  };
  photos?: SurveyPhoto[];
}

export interface SurveySubmitResponse {
  success: boolean;
  surveyId?: number;
  photosUploaded?: number;
  error?: string;
}

export interface GPSPosition {
  latitude: number;
  longitude: number;
  accuracy: number;
}

export interface Survey {
  id: number;
  latitude: number;
  longitude: number;
  gps_accuracy?: number;
  volunteer_name: string;
  family_head_name: string;
  notes?: string;
  surveyed_at: string;
  created_at: string;
  photos?: { url: string; public_id: string }[];
}

export interface GetAllSurveysResponse {
  success: boolean;
  surveys?: Survey[];
  error?: string;
}
