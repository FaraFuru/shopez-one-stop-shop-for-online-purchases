import express from 'express';
import {
  buyNowOrder,
  placeCartOrder,
  getMyOrders,
  cancelMyOrder,
  getAllOrders,
  updateOrderStatus,
} from '../controllers/orderController.js';
import { protect, adminOnly } from '../middleware/authMiddleware.js';

const router = express.Router();

router.post('/buy-now', protect, buyNowOrder);
router.post('/place-cart-order', protect, placeCartOrder);
router.get('/my-orders', protect, getMyOrders);
router.put('/:id/cancel', protect, cancelMyOrder);

router.get('/', protect, adminOnly, getAllOrders);
router.put('/:id/status', protect, adminOnly, updateOrderStatus);

export default router;

