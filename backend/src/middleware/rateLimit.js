const rateLimit = require('express-rate-limit');

// Limiter les tentatives de connexion (anti-force brute)
const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 tentatives max par IP par window
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Trop de tentatives de connexion. Réessayez plus tard.' },
});

// Limiter les inscriptions (anti-spam)
const registerLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 heure
    max: 3, // 3 inscriptions max par IP par heure
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: "Trop de tentatives d'inscription. Réessayez plus tard." },
});

// Limiter la vérification OTP (anti-force brute sur le code)
const otpLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 5, // 5 tentatives max de code par IP par fenêtre
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Trop de tentatives de vérification. Réessayez plus tard.' },
});

// Limiter les requêtes API générales
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 300,
    standardHeaders: true,
    legacyHeaders: false,
});

module.exports = { loginLimiter, registerLimiter, otpLimiter, apiLimiter };
