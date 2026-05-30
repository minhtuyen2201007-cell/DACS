import { Router } from 'express';
import * as propertyController from '../controllers/propertyController.js';
import { authenticate, authorize } from '../middlewares/authMiddleware.js';
import { uploadImages } from '../middlewares/uploadMiddleware.js';

const router = Router();

router.get('/', propertyController.listProperties);
router.post('/ai/predict', authenticate, authorize('seller', 'admin', 'customer'), propertyController.predictPrice);
router.post('/ai/recommend', authenticate, propertyController.recommendProperties);
router.get(
  '/seller/mine',
  authenticate,
  authorize('seller', 'admin'),
  propertyController.myListings
);
router.post(
  '/',
  authenticate,
  authorize('seller', 'admin'),
  uploadImages,
  propertyController.createProperty
);
router.get('/:id', propertyController.getProperty);
router.put(
  '/:id',
  authenticate,
  authorize('seller', 'admin'),
  propertyController.updateProperty
);
router.delete(
  '/:id',
  authenticate,
  authorize('seller', 'admin'),
  propertyController.deleteProperty
);

export default router;
