const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Otp = require('../models/Otp');
const Todo = require('../models/Todo');
const { isValidEmail, sanitize } = require('../utils/security');
const { sendOtpEmail, sendEmail } = require('../utils/email');

// Génère un token JWT
const generateToken = (id) => {
    return jwt.sign({ id }, process.env.JWT_SECRET, {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
    });
};

// Génère un code OTP à 6 chiffres
const generateOtp = () => {
    return String(Math.floor(100000 + Math.random() * 900000));
};

// Durée de validité du code OTP (10 min)
const OTP_TTL_MS = 10 * 60 * 1000;

// ====== INSCRIPTION ======
// POST /api/auth/register
// Cree le compte (non verifie) et envoie le code OTP par email.
// Le compte ne peut pas se connecter tant qu'il n'est pas verifie.
const register = async (req, res, next) => {
    try {
        const { name, email, password } = req.body;

        if (!name || !email || !password) {
            return res.status(400).json({ message: 'Nom, email et mot de passe obligatoires.' });
        }

        if (!isValidEmail(email)) {
            return res.status(400).json({ message: 'Email invalide.' });
        }

        if (password.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
        }

        // Vérifie si l'email existe déjà
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return res.status(409).json({ message: 'Cet email est déjà utilisé.' });
        }

        // Détermine si l'utilisateur est admin (via ADMIN_EMAIL)
        const isAdmin = process.env.ADMIN_EMAIL && email.toLowerCase() === process.env.ADMIN_EMAIL.toLowerCase();

        // Cree le compte NON verifie
        const user = await User.create({
            name: sanitize(name),
            email: email.toLowerCase(),
            password,
            role: isAdmin ? 'admin' : 'user',
            verified: false,
        });

        // Genere et envoie le code OTP
        const code = generateOtp();
        const otp = await Otp.create({
            email: user.email,
            code,
            expiresAt: new Date(Date.now() + OTP_TTL_MS),
        });

        // Envoi de l'email. Si l'envoi echoue, on ne supprime PAS le compte :
        // l'email a pu être envoyé (Gmail confirme l'envoi avant un possible
        // timeout). Le compte reste, l'utilisateur pourra renvoyer le code.
        try {
            await sendOtpEmail(user.email, code);
            res.status(201).json({
                message: "Compte créé. Vérifiez votre email : un code à 6 chiffres a été envoyé.",
                requiresVerification: true,
                email: user.email,
            });
        } catch (emailErr) {
            console.error('⚠️ Envoi email OTP echoue :', emailErr.message);
            res.status(201).json({
                message: "Compte créé. Si vous n'avez pas reçu le code, utilisez « Recevoir un nouveau code ».",
                requiresVerification: true,
                email: user.email,
                resendAvailable: true,
            });
        }
    } catch (err) {
        next(err);
    }
};

// ====== CONNEXION ======
// POST /api/auth/login
// N'autorise la connexion que si le compte est verifie.
const login = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email et mot de passe obligatoires.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');

        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
        }

        // ⭐ Le compte doit être verifie pour se connecter
        if (!user.verified) {
            return res.status(403).json({
                message: 'Email non vérifié. Vérifiez votre boîte mail avec le code reçu.',
                requiresVerification: true,
                email: user.email,
            });
        }

        const token = generateToken(user.id);

        res.json({
            message: 'Connexion réussie',
            token,
            user: user.toJSON(),
        });
    } catch (err) {
        next(err);
    }
};

// ====== VÉRIFICATION OTP ======
// POST /api/auth/verify-otp
// Body: { email, code }
// Verifie le code, marque le compte comme verifie, retourne le token.
const verifyOtp = async (req, res, next) => {
    try {
        const { email, code } = req.body;

        if (!email || !code) {
            return res.status(400).json({ message: 'Email et code obligatoires.' });
        }

        const otp = await Otp.findOne({
            email: email.toLowerCase(),
            code: String(code).trim(),
            consumed: false,
        }).sort({ createdAt: -1 });

        if (!otp) {
            return res.status(400).json({ message: 'Code de vérification invalide.' });
        }

        if (otp.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Code expiré. Veuillez en demander un nouveau.' });
        }

        // Marque le code comme consomme
        otp.consumed = true;
        await otp.save();

        // Marque le compte comme verifie
        const user = await User.findOne({ email: otp.email });
        if (!user) {
            return res.status(404).json({ message: 'Compte introuvable.' });
        }
        user.verified = true;
        await user.save();

        const token = generateToken(user.id);

        res.json({
            message: 'Email vérifié. Connexion réussie.',
            token,
            user: user.toJSON(),
        });
    } catch (err) {
        next(err);
    }
};

// ====== RÉENVOI DU CODE OTP ======
// POST /api/auth/resend-otp
// Body: { email, password } (password pour confirmer l'identite)
const resendOtp = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({ message: 'Email et mot de passe obligatoires.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Email ou mot de passe incorrect.' });
        }

        if (user.verified) {
            return res.status(400).json({ message: 'Ce compte est déjà vérifié.' });
        }

        const code = generateOtp();
        await Otp.create({
            email: user.email,
            code,
            expiresAt: new Date(Date.now() + OTP_TTL_MS),
        });

        await sendOtpEmail(user.email, code);

        res.json({
            message: 'Nouveau code envoyé. Vérifiez votre boîte mail.',
            requiresVerification: true,
        });
    } catch (err) {
        next(err);
    }
};

// ====== USER COURANT ======
// GET /api/auth/me
const getMe = async (req, res, next) => {
    try {
        const user = await User.findById(req.user.id);
        res.json({ user: user.toJSON() });
    } catch (err) {
        next(err);
    }
};

// ====== MOT DE PASSE OUBLIE ======
// POST /api/auth/forgot-password
// Body: { email }
// Genere un code de reinitialisation (purpose: 'reset') et l'envoie par email.
// Ne revele PAS si l'email existe (securite : anti-enumeration).
const forgotPassword = async (req, res, next) => {
    try {
        const { email } = req.body;

        if (!email || !isValidEmail(email)) {
            return res.status(400).json({ message: 'Email invalide.' });
        }

        const user = await User.findOne({ email: email.toLowerCase() });

        // On renvoie toujours un message neutre, meme si l'email n'existe pas
        if (user) {
            const code = generateOtp();
            await Otp.create({
                email: user.email,
                code,
                expiresAt: new Date(Date.now() + OTP_TTL_MS),
                purpose: 'reset',
            });

            try {
                await sendOtpEmail(user.email, code);
            } catch (emailErr) {
                console.error('❌ Envoi email reset echoue :', emailErr.message);
                return res.status(500).json({
                    message: "Erreur d'envoi du courriel. Vérifiez la configuration de l'email (EMAIL_PROVIDER / identifiants).",
                });
            }
        }

        res.json({
            message: "Si un compte existe pour cet email, un code de réinitialisation a été envoyé.",
        });
    } catch (err) {
        next(err);
    }
};

// ====== RÉINITIALISATION DU MOT DE PASSE ======
// POST /api/auth/reset-password
// Body: { email, code, newPassword }
// Verifie le code reset, met a jour le mot de passe.
const resetPassword = async (req, res, next) => {
    try {
        const { email, code, newPassword } = req.body;

        if (!email || !code || !newPassword) {
            return res.status(400).json({ message: 'Email, code et nouveau mot de passe obligatoires.' });
        }

        if (newPassword.length < 6) {
            return res.status(400).json({ message: 'Le mot de passe doit contenir au moins 6 caractères.' });
        }

        const otp = await Otp.findOne({
            email: email.toLowerCase(),
            code: String(code).trim(),
            purpose: 'reset',
            consumed: false,
        }).sort({ createdAt: -1 });

        if (!otp) {
            return res.status(400).json({ message: 'Code de réinitialisation invalide.' });
        }

        if (otp.expiresAt < new Date()) {
            return res.status(400).json({ message: 'Code expiré. Veuillez en demander un nouveau.' });
        }

        const user = await User.findOne({ email: otp.email });
        if (!user) {
            return res.status(404).json({ message: 'Compte introuvable.' });
        }

        // Marque le code comme consomme
        otp.consumed = true;
        await otp.save();

        // Met a jour le mot de passe (hash automatique via le hook pre-save)
        user.password = newPassword;
        await user.save();

        res.json({ message: 'Mot de passe réinitialisé. Vous pouvez vous connecter.' });
    } catch (err) {
        next(err);
    }
};

// ====== SUPPRESSION DU COMPTE ======
// POST /api/auth/delete-account
// Body: { password } — confirme l'identite par le mot de passe.
// Supprime le compte, toutes ses taches et les codes OTP.
const deleteAccount = async (req, res, next) => {
    try {
        const { password } = req.body;

        if (!password) {
            return res.status(400).json({ message: 'Mot de passe obligatoire pour confirmer la suppression.' });
        }

        const user = await User.findById(req.user.id).select('+password');
        if (!user) {
            return res.status(404).json({ message: 'Compte introuvable.' });
        }

        if (!(await user.comparePassword(password))) {
            return res.status(401).json({ message: 'Mot de passe incorrect.' });
        }

        // Suppression en cascade : taches + codes OTP du compte
        await Todo.deleteMany({ user: user._id });
        await Otp.deleteMany({ email: user.email });
        await User.deleteOne({ _id: user._id });

        res.json({ message: 'Compte supprimé définitivement.' });
    } catch (err) {
        next(err);
    }
};

module.exports = { register, login, verifyOtp, resendOtp, getMe, forgotPassword, resetPassword, deleteAccount, generateToken };
