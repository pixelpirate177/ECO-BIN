import express from 'express';
import { registerUser, authUser, getUserProfile, forgotPassword, resetPassword } from '../controllers/authController.js';
import { protect } from '../middleware/authMiddleware.js';
import { userSignupRules, userLoginRules, validate } from '../middleware/validatorMiddleware.js';

const router = express.Router();

router.post('/signup', userSignupRules(), validate, registerUser);
router.post('/login', userLoginRules(), validate, authUser);
router.get('/profile', protect, getUserProfile);
router.post('/forgotpassword', forgotPassword);
router.put('/resetpassword/:resettoken', resetPassword);

export default router;
