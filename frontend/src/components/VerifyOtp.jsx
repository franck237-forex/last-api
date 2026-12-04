import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import API from '../services/api';

/**
 * Page de vérification OTP
 * - Reçoit email + password via le state de navigation (location.state)
 * - Affiche un input à 6 chiffres
 * - Vérifie le code via /auth/verify-otp
 * - Si le code est expiré : propose de renvoyer un nouveau code (/auth/resend-otp)
 * - Sur succès : stocke token + user et va à /todos
 */
function VerifyOtp() {
    const navigate = useNavigate();
    const location = useLocation();

    const email = location.state?.email || '';
    const password = location.state?.password || '';

    const [code, setCode] = useState('');
    const [error, setError] = useState('');
    const [info, setInfo] = useState('');
    const [loading, setLoading] = useState(false);
    const [sending, setSending] = useState(false);

    // Limite le code à 6 chiffres
    const handleChange = (e) => {
        let val = e.target.value.replace(/\D/g, '').slice(0, 6);
        setCode(val);
        setError('');
    };

    const handleVerify = async (e) => {
        e.preventDefault();
        if (code.length !== 6) {
            setError('Veuillez entrer les 6 chiffres du code.');
            return;
        }
        setLoading(true);
        setError('');
        try {
            const res = await API.post('/auth/verify-otp', { email, code });
            localStorage.setItem('token', res.data.token);
            localStorage.setItem('user', JSON.stringify(res.data.user));
            navigate('/todos');
        } catch (err) {
            const msg = err.response?.data?.message || 'Code invalide.';
            setError(msg);
            // Si le code est expiré, on propose un réenvoi
            if (msg.includes('expir') || msg.includes('Expir')) {
                setInfo('Le code a expiré. Vous pouvez en recevoir un nouveau.');
            }
        } finally {
            setLoading(false);
        }
    };

    const handleResend = async () => {
        setSending(true);
        setError('');
        setInfo('');
        try {
            const res = await API.post('/auth/resend-otp', { email, password });
            setInfo('Nouveau code envoyé. Vérifiez votre boîte mail.');
            setCode('');
        } catch (err) {
            setError(err.response?.data?.message || 'Erreur lors du renvoi du code.');
        } finally {
            setSending(false);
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
                        <div className="login-welcome-icon otp-icon">📧</div>
                        <div className="login-eyebrow">VÉRIFICATION</div>
                        <h1>Vérifiez votre email</h1>
                        <p className="login-description">
                            Un code à 6 chiffres a été envoyé à <strong>{email}</strong>.
                            Entrez-le ci-dessous pour finaliser votre inscription.
                        </p>
                    </div>

                    {error && <div className="login-error">⚠️ {error}</div>}
                    {info && <div className="login-error login-info">ℹ️ {info}</div>}

                    <form onSubmit={handleVerify}>
                        <div className="login-field">
                            <label htmlFor="otp">Code de vérification</label>
                            <div className="login-input-wrapper otp-input-wrapper">
                                <input
                                    id="otp"
                                    type="text"
                                    inputMode="numeric"
                                    pattern="[0-9]*"
                                    autoComplete="one-time-code"
                                    placeholder="000000"
                                    value={code}
                                    onChange={handleChange}
                                    className="otp-input"
                                    required
                                    autoFocus
                                />
                            </div>
                            <p className="otp-hint">6 chiffres — vérifiez votre boîte de réception (et les courriels indésirables).</p>
                        </div>

                        <button type="submit" className="login-submit" disabled={loading || code.length !== 6}>
                            {loading ? 'Vérification...' : 'Vérifier'}
                        </button>
                    </form>

                    <div className="login-divider">
                        <span />
                        <p>OU</p>
                        <span />
                    </div>

                    <button
                        onClick={handleResend}
                        className="otp-resend"
                        disabled={sending}
                    >
                        {sending ? 'Envoi en cours...' : '✉️ Recevoir un nouveau code'}
                    </button>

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

export default VerifyOtp;
