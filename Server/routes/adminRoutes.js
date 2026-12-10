import express from 'express';
import {
  getStoreConfig,
  updateBanner,
  getAllUsers,
  getAnalytics,
} from '../controllers/adminController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.get('/config', getStoreConfig);
router.put('/banner', protect, adminOnly, updateBanner);
router.get('/users', protect, adminOnly, getAllUsers);
router.get('/analytics', protect, adminOnly, getAnalytics);

export default router;

