import { Router, Request, Response } from 'express';
import {
  checkNearbySurveys,
  createSurvey,
  addSurveyPhoto,
  getAllSurveys,
} from '../services/surveyService';
import { uploadPhoto } from '../services/cloudinaryService';

const router = Router();

/**
 * POST /api/surveys/check
 * Check if a nearby survey exists within the given radius.
 */
router.post('/check', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, radius } = req.body;

    if (!latitude || !longitude) {
      res.status(400).json({
        success: false,
        error: 'Latitude and longitude are required',
      });
      return;
    }

    const radiusMeters = radius || parseInt(process.env.DEFAULT_RADIUS_METERS || '10');
    const result = await checkNearbySurveys(
      parseFloat(latitude),
      parseFloat(longitude),
      radiusMeters
    );

    res.json(result);
  } catch (error) {
    console.error('Check survey error:', error);
    res.status(500).json({ success: false, error: 'Failed to check surveys' });
  }
});

/**
 * POST /api/surveys
 * Create a new survey with optional photo uploads.
 * Expects multipart/form-data with fields and 'photos' file array.
 */
router.post('/', async (req: Request, res: Response) => {
  try {
    const { latitude, longitude, gpsAccuracy, volunteerName, familyHeadName, notes } = req.body;

    if (!latitude || !longitude || !volunteerName || !familyHeadName) {
      res.status(400).json({
        success: false,
        error: 'Latitude, longitude, volunteer name, and family head name are required',
      });
      return;
    }

    // Create the survey record
    const surveyId = await createSurvey({
      latitude: parseFloat(latitude),
      longitude: parseFloat(longitude),
      gpsAccuracy: gpsAccuracy ? parseFloat(gpsAccuracy) : undefined,
      volunteerName,
      familyHeadName,
      notes,
    });

    // Upload photos if provided
    const files = req.files as Express.Multer.File[] | undefined;
    const uploadedPhotos: { url: string; publicId: string }[] = [];

    if (files && files.length > 0) {
      for (const file of files) {
        try {
          const result = await uploadPhoto(file.buffer, surveyId);
          await addSurveyPhoto(surveyId, result.url, result.publicId);
          uploadedPhotos.push(result);
        } catch (uploadError) {
          console.error('Photo upload error:', uploadError);
          // Continue with other photos even if one fails
        }
      }
    }

    res.status(201).json({
      success: true,
      surveyId,
      photosUploaded: uploadedPhotos.length,
    });
  } catch (error) {
    console.error('Create survey error:', error);
    res.status(500).json({ success: false, error: 'Failed to create survey' });
  }
});

/**
 * GET /api/surveys
 * Get all surveys (for admin/dashboard view).
 */
router.get('/', async (_req: Request, res: Response) => {
  try {
    const surveys = await getAllSurveys();
    res.json({ success: true, surveys });
  } catch (error) {
    console.error('Get surveys error:', error);
    res.status(500).json({ success: false, error: 'Failed to fetch surveys' });
  }
});

export default router;
