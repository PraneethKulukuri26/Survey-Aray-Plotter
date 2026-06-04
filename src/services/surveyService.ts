import pool from '../config/db';
import { haversine } from '../utils/haversine';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export interface SurveyRow extends RowDataPacket {
  id: number;
  latitude: number;
  longitude: number;
  gps_accuracy: number | null;
  volunteer_name: string | null;
  family_head_name: string | null;
  notes: string | null;
  surveyed_at: Date | null;
  created_at: Date;
}

export interface PhotoRow extends RowDataPacket {
  id: number;
  survey_id: number;
  image_url: string;
  cloudinary_public_id: string | null;
}

export interface NearbyResult {
  exists: boolean;
  distance?: number;
  survey?: {
    id: number;
    volunteerName: string | null;
    familyHeadName: string | null;
    surveyedAt: string | null;
    notes: string | null;
  };
  photos?: { url: string }[];
}

/**
 * Check for nearby surveys within a given radius.
 * Returns the closest survey if found.
 */
export async function checkNearbySurveys(
  latitude: number,
  longitude: number,
  radiusMeters: number = 10
): Promise<NearbyResult> {
  const [rows] = await pool.query<SurveyRow[]>('SELECT * FROM surveys');

  let closestSurvey: SurveyRow | null = null;
  let closestDistance = Infinity;

  for (const survey of rows) {
    const distance = haversine(
      latitude,
      longitude,
      parseFloat(survey.latitude as any),
      parseFloat(survey.longitude as any)
    );

    if (distance <= radiusMeters && distance < closestDistance) {
      closestDistance = distance;
      closestSurvey = survey;
    }
  }

  if (!closestSurvey) {
    return { exists: false };
  }

  // Fetch photos for the closest survey
  const [photos] = await pool.query<PhotoRow[]>(
    'SELECT * FROM survey_photos WHERE survey_id = ?',
    [closestSurvey.id]
  );

  return {
    exists: true,
    distance: Math.round(closestDistance * 10) / 10, // Round to 1 decimal
    survey: {
      id: closestSurvey.id,
      volunteerName: closestSurvey.volunteer_name,
      familyHeadName: closestSurvey.family_head_name,
      surveyedAt: closestSurvey.surveyed_at
        ? closestSurvey.surveyed_at.toISOString().split('T')[0]
        : null,
      notes: closestSurvey.notes,
    },
    photos: photos.map((p) => ({ url: p.image_url })),
  };
}

export interface CreateSurveyData {
  latitude: number;
  longitude: number;
  gpsAccuracy?: number;
  volunteerName: string;
  familyHeadName: string;
  notes?: string;
}

/**
 * Create a new survey record.
 */
export async function createSurvey(
  data: CreateSurveyData
): Promise<number> {
  const [result] = await pool.query<ResultSetHeader>(
    `INSERT INTO surveys (latitude, longitude, gps_accuracy, volunteer_name, family_head_name, notes, surveyed_at)
     VALUES (?, ?, ?, ?, ?, ?, NOW())`,
    [
      data.latitude,
      data.longitude,
      data.gpsAccuracy || null,
      data.volunteerName,
      data.familyHeadName,
      data.notes || null,
    ]
  );

  return result.insertId;
}

/**
 * Add a photo record linked to a survey.
 */
export async function addSurveyPhoto(
  surveyId: number,
  imageUrl: string,
  cloudinaryPublicId: string
): Promise<void> {
  await pool.query(
    `INSERT INTO survey_photos (survey_id, image_url, cloudinary_public_id)
     VALUES (?, ?, ?)`,
    [surveyId, imageUrl, cloudinaryPublicId]
  );
}

/**
 * Get all surveys with their associated photos (for admin view).
 */
export async function getAllSurveys(): Promise<any[]> {
  const [surveys] = await pool.query<SurveyRow[]>(
    'SELECT * FROM surveys ORDER BY created_at DESC'
  );

  if (surveys.length === 0) {
    return [];
  }

  const [photos] = await pool.query<PhotoRow[]>(
    'SELECT * FROM survey_photos'
  );

  return surveys.map((survey) => ({
    ...survey,
    photos: photos
      .filter((p) => p.survey_id === survey.id)
      .map((p) => ({
        url: p.image_url,
        public_id: p.cloudinary_public_id,
      })),
  }));
}
