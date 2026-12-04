import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import API from '../services/api';
import Avatar from './Avatar';

function Login() {
    const navigate = useNavigate();
    const location = useLocation();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState('');
    const [info, setInfo] = useState(location.state?.message || '');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        setLoading(true);
        try {
            const res = await API.post('/auth/login', { email, password });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/todos');
        } catch (err) {
            const data = err.response?.data;
            // ⭐ Compte non vérifié → vers la page OTP
            if (data?.requiresVerification) {
                navigate('/verify-otp', { state: { email, password } });
            } else {
                setError(data?.message || "Échec de la connexion");
            }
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
                        {/* Avatar profil — visible dès le login, personnalisable */}
                        <Avatar user={{}} size={76} />
                        <div className="login-eyebrow">BIEN RETOURNER</div>
                        <h1>Bon retour</h1>
                        <p className="login-description">
                            Connectez-vous pour accéder à vos tâches et garder le contrôle.
                        </p>
                    </div>

                    {info && <div className="login-info">✅ {info}</div>}
                    {error && <div className="login-error">⚠️ {error}</div>}

                    <form onSubmit={handleSubmit}>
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
                                    placeholder="Votre mot de passe"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    autoComplete="current-password"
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
                            {loading ? "Connexion..." : "Se connecter"}
                        </button>
                    </form>

                    <p className="login-forgot">
                        <Link to="/forgot-password">Mot de passe oublié ?</Link>
                    </p>

                    <div className="login-divider">
                        <span />
                        <p>OU</p>
                        <span />
                    </div>

                    <p className="login-register">
                        Pas encore de compte ?
                        <Link to="/register">Créer un compte</Link>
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

export default Login;
