const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Protège les routes : exige un token valide
const protect = async (req, res, next) => {
    try {
        let token;

        // Récupère le token depuis le header Authorization
        if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
            token = req.headers.authorization.split(' ')[1];
        }

        if (!token) {
            return res.status(401).json({ message: 'Non autorisé. Token manquant.' });
        }

        // Vérifie le token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        // Récupère l'utilisateur (sans le mot de passe)
        req.user = await User.findById(decoded.id).select('-password');

        if (!req.user) {
            return res.status(401).json({ message: 'Utilisateur introuvable.' });
        }

        next();
    } catch (err) {
        console.error('Erreur auth middleware:', err.message);
        return res.status(401).json({ message: 'Token invalide ou expiré.' });
    }
};

// Résume l'accès aux administrateurs
const admin = (req, res, next) => {
    if (req.user && req.user.role === 'admin') {
        return next();
    }
    return res.status(403).json({ message: 'Accès refusé. Rôle administrateur requis.' });
};

module.exports = { protect, admin };
