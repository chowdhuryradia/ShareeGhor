import express from 'express';
import { getCart, addToCart, updateCartQty, removeFromCart } from '../Controllers/cartController.js';
import { protect } from '../Middlewares/authMiddleware.js';

const router = express.Router();

router.get('/', protect, getCart);
router.post('/add', protect, addToCart);
router.put('/quantity', protect, updateCartQty);
router.delete('/remove/:productId', protect, removeFromCart);

export default router;