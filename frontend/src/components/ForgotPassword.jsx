import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import API from '../services/api';
import Avatar from './Avatar';

function ForgotPassword() {
    const navigate = useNavigate();
    // 'request' = demande du code, 'reset' = saisie du code + nouveau mot de passe
    const [step, setStep] = useState('request');
    const [email, setEmail] = useState('');
    const [code, setCode] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [info, setInfo] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleRequest = async (e) => {
        e.preventDefault();
        setError('');
        setInfo('');
        setLoading(true);
        try {
            const res = await API.post('/auth/forgot-password', { email });
            setInfo(res.data.message);
            setStep('reset');
        } catch (err) {
            setError(err.response?.data?.message || 'Échec de l\'envoi du code.');
        } finally {
            setLoading(false);
        }
    };

    const handleReset = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            await API.post('/auth/reset-password', {
                email,
                code,
                newPassword,
            });
            // Redirection vers la connexion
            navigate('/login', {
                state: { message: 'Mot de passe réinitialisé. Vous pouvez vous connecter.' },
            });
        } catch (err) {
            setError(err.response?.data?.message || 'Échec de la réinitialisation.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-content">
                <div className="login-brand">
                    <div className="brand-icon">✅</div>
                    <span>To-Do App</span>
                </div>

                <div className="login-card">
                    <div className="login-card-header">
                        <Avatar user={{}} size={76} />
                        <div className="login-eyebrow">ACCÈS RESTORED</div>
                        <h1>Mot de passe oublié</h1>
                        <p className="login-description">
                            Un code de réinitialisation sera envoyé à votre adresse email.
                        </p>
                    </div>

                    {error && <div className="login-error">⚠️ {error}</div>}
                    {info && <div className="login-info">📩 {info}</div>}

                    {step === 'request' ? (
                        <form onSubmit={handleRequest}>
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

                            <button type="submit" className="login-submit" disabled={loading}>
                                {loading ? "Envoi..." : "Envoyer le code"}
                            </button>
                        </form>
                    ) : (
                        <form onSubmit={handleReset}>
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
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <label htmlFor="code">Code reçu (6 chiffres)</label>
                                <div className="login-input-wrapper">
                                    <span>🔑</span>
                                    <input
                                        id="code"
                                        type="text"
                                        inputMode="numeric"
                                        maxLength={6}
                                        placeholder="000000"
                                        value={code}
                                        onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
                                        required
                                    />
                                </div>
                            </div>

                            <div className="login-field">
                                <label htmlFor="newPassword">Nouveau mot de passe</label>
                                <div className="login-input-wrapper">
                                    <span>🔒</span>
                                    <input
                                        id="newPassword"
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Au moins 6 caractères"
                                        value={newPassword}
                                        onChange={(e) => setNewPassword(e.target.value)}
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
                                {loading ? "Réinitialisation..." : "Réinitialiser"}
                            </button>
                        </form>
                    )}

                    <div className="login-divider">
                        <span />
                        <p>OU</p>
                        <span />
                    </div>

                    <p className="login-register">
                        <Link to="/login">← Retour à la connexion</Link>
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

export default ForgotPassword;
