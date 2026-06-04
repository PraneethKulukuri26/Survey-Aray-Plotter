import { NearbyCheckResult, SurveySubmitResponse, GetAllSurveysResponse } from '@/types';
import { compressImages } from './compress';

const API_BASE = (process.env.NEXT_PUBLIC_API_URL || '').replace(/\/$/, '');

/**
 * Check if a nearby house has already been surveyed.
 */
export async function checkHouseStatus(
  latitude: number,
  longitude: number,
  radius: number = 10
): Promise<NearbyCheckResult> {
  const response = await fetch(`${API_BASE}/api/surveys/check`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ latitude, longitude, radius }),
  });

  if (!response.ok) {
    throw new Error('Failed to check house status');
  }

  return response.json();
}

/**
 * Submit a new survey with photos.
 */
export async function submitSurvey(
  data: {
    latitude: number;
    longitude: number;
    gpsAccuracy: number;
    volunteerName: string;
    familyHeadName: string;
    notes: string;
  },
  photos: File[]
): Promise<SurveySubmitResponse> {
  const formData = new FormData();

  formData.append('latitude', data.latitude.toString());
  formData.append('longitude', data.longitude.toString());
  formData.append('gpsAccuracy', data.gpsAccuracy.toString());
  formData.append('volunteerName', data.volunteerName);
  formData.append('familyHeadName', data.familyHeadName);
  formData.append('notes', data.notes);

  // Compress photos before uploading (reduces ~5MB → ~150KB per photo)
  const compressedPhotos = photos.length > 0 ? await compressImages(photos) : [];

  compressedPhotos.forEach((photo) => {
    formData.append('photos', photo);
  });

  const response = await fetch(`${API_BASE}/api/surveys`, {
    method: 'POST',
    body: formData,
  });

  if (!response.ok) {
    throw new Error('Failed to submit survey');
  }

  return response.json();
}

/**
 * Fetch all surveys (for admin dashboard).
 */
export async function getAllSurveys(): Promise<GetAllSurveysResponse> {
  const response = await fetch(`${API_BASE}/api/surveys`, {
    method: 'GET',
  });

  if (!response.ok) {
    throw new Error('Failed to fetch surveys');
  }

  return response.json();
}
