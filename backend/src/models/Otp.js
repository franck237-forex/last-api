const mongoose = require('mongoose');

// Modele pour les codes OTP de verification par email
const otpSchema = new mongoose.Schema({
    email: {
        type: String,
        required: true,
        lowercase: true,
        trim: true,
    },
    code: {
        type: String,
        required: true,
    },
    expiresAt: {
        type: Date,
        required: true,
    },
    consumed: {
        type: Boolean,
        default: false,
    },
    // Utilité du code : 'verification' (inscription) ou 'reset' (mot de passe oublié)
    purpose: {
        type: String,
        enum: ['verification', 'reset'],
        default: 'verification',
    },
}, {
    timestamps: true,
});

// Index pour nettoyer les codes enexpires et pour la recherche par email
otpSchema.index({ email: 1 });
otpSchema.index({ expiresAt: 1 }, { expireAfterSeconds: 0 });
otpSchema.index({ email: 1, purpose: 1 });

module.exports = mongoose.model('Otp', otpSchema);
