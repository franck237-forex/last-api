import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import Avatar from './Avatar';

function Register() {
    const navigate = useNavigate();
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            // L'inscription renvoie requiresVerification (pas de token)
            await API.post('/auth/register', { name, email, password });
            // ⭐ On va à la page de vérification OTP avec email + password
            navigate('/verify-otp', { state: { email, password } });
        } catch (err) {
            setError(err.response?.data?.message || "Échec de l'inscription");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-content">
                {/* Brand */}
                <div className="login-brand">
                    <div className="brand-icon">✅</div>
                    <span>To-Do App</span>
                </div>

                {/* Card */}
                <div className="login-card">
                    <div className="login-card-header">
                        {/* Avatar profil — visible dès l'inscription, personnalisable */}
                        <Avatar user={{}} size={76} />
                        <div className="login-eyebrow">COMMENCER</div>
                        <h1>Créer un compte</h1>
                        <p className="login-description">
                            Rejoignez-nous et organisez vos tâches en toute simplicité.
                        </p>
                    </div>

                    {error && <div className="login-error">⚠️ {error}</div>}

                    <form onSubmit={handleSubmit}>
                        <div className="login-field">
                            <label htmlFor="name">Nom</label>
                            <div className="login-input-wrapper">
                                <span>👤</span>
                                <input
                                    id="name"
                                    type="text"
                                    placeholder="Votre nom"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    autoComplete="name"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <label htmlFor="email">Email</label>
                            <div className="login-input-wrapper">
                                <span>✉️</span>
                                <input
                                    id="email"
                                    type="email"
                                    placeholder="vous@exemple.com"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    autoComplete="email"
                                    required
                                />
                            </div>
                        </div>

                        <div className="login-field">
                            <label htmlFor="password">Mot de passe</label>
                            <div className="login-input-wrapper">
                                <span>🔒</span>
                                <input
                                    id="password"
                                    type={showPassword ? "text" : "password"}
                                    placeholder="Au moins 6 caractères"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="new-password"
                                    required
                                />
                                <button
                                    type="button"
                                    className="password-toggle"
                                    onClick={() => setShowPassword((v) => !v)}
                                    aria-label="Afficher/masquer le mot de passe"
                                >
                                    {showPassword ? "🙈" : "👁️"}
                                </button>
                            </div>
                        </div>

                        <button type="submit" className="login-submit" disabled={loading}>
                            {loading ? "Création..." : "Créer mon compte"}
                        </button>
                    </form>

                    <div className="login-divider">
                        <span />
                        <p>OU</p>
                        <span />
                    </div>

                    <p className="login-register">
                        Déjà inscrit ?
                        <Link to="/login">Se connecter</Link>
                    </p>
                </div>

                <div className="login-footer">
                    <span>To-Do App · 2026</span>
                    <span>Sécurisé · JWT</span>
                </div>
            </div>
        </div>
    );
}

export default Register;
