import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/ThemeContext';
import API from '../services/api';

function Settings({ open, onClose }) {
    const { settings, updateSettings } = useTheme();
    const navigate = useNavigate();
    const [delOpen, setDelOpen] = useState(false);
    const [delPassword, setDelPassword] = useState('');
    const [delError, setDelError] = useState('');
    const [deleting, setDeleting] = useState(false);

    if (!open) return null;

    const handleDelete = async (e) => {
        e.preventDefault();
        setDelError('');
        setDeleting(true);
        try {
            await API.post('/auth/delete-account', { password: delPassword });
            // Deconnexion et retour a la connexion
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            navigate('/login');
        } catch (err) {
            setDelError(err.response?.data?.message || 'Échec de la suppression.');
        } finally {
            setDeleting(false);
        }
    };

    return (
        <div className="settings-backdrop" onClick={onClose}>
            <div className="settings-panel" onClick={(e) => e.stopPropagation()}>
                <div className="settings-header">
                    <h3>⚙️ Personnalisation</h3>
                    <button className="settings-close" onClick={onClose} aria-label="Fermer">×</button>
                </div>

                <div className="settings-body">
                    {/* Mode */}
                    <div className="settings-group">
                        <span className="settings-label">Mode d'affichage</span>
                        <div className="settings-options">
                            <button
                                className={"settings-option " + (settings.mode === 'dark' ? 'active' : '')}
                                onClick={() => updateSettings({ mode: 'dark' })}
                            >
                                🌙 Sombre
                            </button>
                            <button
                                className={"settings-option " + (settings.mode === 'light' ? 'active' : '')}
                                onClick={() => updateSettings({ mode: 'light' })}
                            >
                                ☀️ Clair
                            </button>
                        </div>
                    </div>

                    {/* Densité */}
                    <div className="settings-group">
                        <span className="settings-label">Densité</span>
                        <div className="settings-options">
                            <button
                                className={"settings-option " + (settings.density === 'comfort' ? 'active' : '')}
                                onClick={() => updateSettings({ density: 'comfort' })}
                            >
                                🧘 Confort
                            </button>
                            <button
                                className={"settings-option " + (settings.density === 'compact' ? 'active' : '')}
                                onClick={() => updateSettings({ density: 'compact' })}
                            >
                                📋 Compact
                            </button>
                        </div>
                    </div>

                    {/* Afficher stats */}
                    <div className="settings-group">
                        <span className="settings-label">Tableau de bord</span>
                        <button
                            className="settings-switch"
                            onClick={() => updateSettings({ showStats: !settings.showStats })}
                        >
                            <span className={"switch-track " + (settings.showStats ? 'on' : '')}>
                                <span className="switch-thumb" />
                            </span>
                            <span className="switch-text">
                                {settings.showStats ? 'Stats visibles' : 'Stats masquées'}
                            </span>
                        </button>
                    </div>

                    {/* Zone de danger — suppression du compte */}
                    <div className="settings-danger">
                        <div className="settings-danger-header">
                            <span className="settings-danger-icon">🗑️</span>
                            <div>
                                <div className="settings-label danger">Supprimer le compte</div>
                                <div className="settings-danger-desc">
                                    Supprime définitivement le compte et toutes les tâches. Action irréversible.
                                </div>
                            </div>
                        </div>

                        {delOpen ? (
                            <form onSubmit={handleDelete} className="settings-danger-form">
                                <input
                                    type="password"
                                    placeholder="Confirmez avec votre mot de passe"
                                    value={delPassword}
                                    onChange={(e) => setDelPassword(e.target.value)}
                                    autoComplete="current-password"
                                    required
                                />
                                {delError && <div className="login-error">⚠️ {delError}</div>}
                                <div className="settings-danger-actions">
                                    <button
                                        type="button"
                                        className="btn-secondary"
                                        onClick={() => { setDelOpen(false); setDelPassword(''); setDelError(''); }}
                                        disabled={deleting}
                                    >
                                        Annuler
                                    </button>
                                    <button type="submit" className="btn-danger" disabled={deleting}>
                                        {deleting ? 'Suppression...' : 'Supprimer définitivement'}
                                    </button>
                                </div>
                            </form>
                        ) : (
                            <button
                                type="button"
                                className="btn-danger-outline"
                                onClick={() => setDelOpen(true)}
                            >
                                Supprimer mon compte
                            </button>
                        )}
                    </div>
                </div>

                <div className="settings-footer">
                    <span>Les préférences sont sauvegardées automatiquement</span>
                </div>
            </div>
        </div>
    );
}

export default Settings;
