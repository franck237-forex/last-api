// Charge les variables d'environnement EN PREMIER, avant tout require
// (sinon les modules qui lisent process.env au chargement verraient undefined)
const dotenv = require('dotenv');
dotenv.config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const compression = require('compression');
const morgan = require('morgan');

const connectDB = require('./config/db');
const errorHandler = require('./middleware/error');
const { apiLimiter } = require('./middleware/rateLimit');

const authRoutes = require('./routes/authRoutes');
const todoRoutes = require('./routes/todoRoutes');
const adminRoutes = require('./routes/adminRoutes');

// Connexion à la base de données
connectDB();

const app = express();

// Active le proxy de confiance (indispensable derrière le proxy Render/Railway)
// pour que express-rate-limit identifie correctement les clients via X-Forwarded-For
app.set('trust proxy', 1);

// === Middlewares de sécurité ===
app.use(helmet());
app.use(compression());
app.use(morgan('dev'));

// CORS strict — autorise le frontend déployé + les origins de dev
// CLIENT_URL (env) peut lister plusieurs origins (séparées par des virgules)
const clientOrigins = (process.env.CLIENT_URL || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

app.use(cors({
    origin: [
        ...clientOrigins,
        'https://to-do-list15.vercel.app',
        'https://todo-app-frontend-m9nha08pz-to-do-list15.vercel.app',
        'https://todo-app-frontend-btem.vercel.app',
        'https://todo-app-9vop.vercel.app',
        'http://localhost:3000',
        'http://localhost:5173',
    ],
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization'],
}));

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Limiter les requêtes API
app.use('/api', apiLimiter);

// === Routes ===
app.get('/api/health', (req, res) => {
    res.json({ status: 'OK', message: 'Backend To-Do App en ligne' });
});

app.use('/api/auth', authRoutes);
app.use('/api/todos', todoRoutes);
app.use('/api/admin', adminRoutes);

// 404
app.use((req, res) => {
    res.status(404).json({ message: 'Route introuvable' });
});

// Gestionnaire d'erreurs (à placer en dernier)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Backend To-Do App démarré sur le port ${PORT}`);
});

module.exports = app;
