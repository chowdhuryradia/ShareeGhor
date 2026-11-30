import express from 'express';
import { signupUser, loginUser, logoutUser } from '../Controllers/authController.js';

const router = express.Router();

router.post('/signup', signupUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);

export default router;