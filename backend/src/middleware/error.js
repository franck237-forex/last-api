// Gestionnaire d'erreurs global
const errorHandler = (err, req, res, next) => {
    console.error('Erreur:', err.message);

    // Erreurs de validation Mongoose
    if (err.name === 'ValidationError') {
        const errors = Object.values(err.errors).map(e => e.message);
        return res.status(400).json({ message: 'Erreur de validation', errors });
    }

    // Erreurs de type ObjectId
    if (err.name === 'CastError') {
        return res.status(400).json({ message: 'ID invalide.' });
    }

    // Code d'erreur personnalisé
    const statusCode = err.statusCode || 500;
    const message = err.message || 'Erreur serveur interne.';

    res.status(statusCode).json({
        message,
        ...(process.env.NODE_ENV === 'development' && { stack: err.stack }),
    });
};

module.exports = errorHandler;
