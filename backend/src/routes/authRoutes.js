const express = require('express');
const {
    register,
    login,
    verifyOtp,
    resendOtp,
    getMe,
    forgotPassword,
    resetPassword,
    deleteAccount,
} = require('../controllers/authController');
const { protect } = require('../middleware/auth');
const { loginLimiter, registerLimiter, otpLimiter } = require('../middleware/rateLimit');

const router = express.Router();

router.post('/register', registerLimiter, register);
router.post('/login', loginLimiter, login);
router.post('/verify-otp', otpLimiter, verifyOtp);
router.post('/resend-otp', otpLimiter, resendOtp);
router.get('/me', protect, getMe);

// Mot de passe oublié (anti-enumeration + limite de reinitialisation)
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/reset-password', otpLimiter, resetPassword);

// Suppression du compte (protege par mot de passe)
router.post('/delete-account', protect, deleteAccount);

module.exports = router;
