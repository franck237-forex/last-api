import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useState } from 'react';
import { useTheme } from '../context/ThemeContext';
import Settings from './Settings';
import Avatar from './Avatar';

// Icônes SVG propres (pas d'emoji) — rendu plus réel
const IconHome = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M3 9.5L12 3l9 6.5" />
        <path d="M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10" />
        <path d="M9 21v-6h6v6" />
    </svg>
);
const IconDashboard = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <rect x="3" y="3" width="7" height="9" rx="1" />
        <rect x="14" y="3" width="7" height="5" rx="1" />
        <rect x="14" y="12" width="7" height="9" rx="1" />
        <rect x="3" y="16" width="7" height="5" rx="1" />
    </svg>
);
const IconAdmin = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 2l8 4v6c0 5-3.5 8-8 10-4.5-2-8-5-8-10V6z" />
        <path d="M9 12l2 2 4-4" />
    </svg>
);
const IconSettings = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="3" />
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
);
const IconSun = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
);
const IconMoon = () => (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
    </svg>
);
const IconLogout = () => (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" />
        <polyline points="16 17 21 12 16 7" />
        <line x1="21" y1="12" x2="9" y2="12" />
    </svg>
);

function Navbar() {
    const navigate = useNavigate();
    const location = useLocation();
    const { settings, toggleMode } = useTheme();
    const [settingsOpen, setSettingsOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        navigate('/login');
    };

    const user = JSON.parse(localStorage.getItem('user') || '{}');
    const isAdmin = user.role === 'admin';
    const isHome = location.pathname === '/todos';
    const isDashboard = location.pathname === '/dashboard';

    return (
        <>
            <nav className="navbar">
                <div className="navbar-brand">
                    <span className="logo-icon">
                        <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M9 11l3 3L22 4" />
                            <path d="M21 12v7a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11" />
                        </svg>
                    </span>
                    <span className="brand-text">To-Do</span>
                </div>

                <div className="navbar-right">
                    <div className="navbar-user">
                        <Avatar user={user} size={36} />
                        <span className="navbar-user-name">{user.name || 'Utilisateur'}</span>
                    </div>

                    <Link
                        to="/todos"
                        className={"navbar-btn navbar-link " + (isHome ? 'active' : '')}
                        title="Retour à l'accueil"
                    >
                        <IconHome /> <span className="btn-text">Accueil</span>
                    </Link>

                    <Link
                        to="/dashboard"
                        className={"navbar-btn navbar-link " + (isDashboard ? 'active' : '')}
                    >
                        <IconDashboard /> <span className="btn-text">Dashboard</span>
                    </Link>

                    {isAdmin && (
                        <Link to="/admin" className="navbar-btn navbar-link">
                            <IconAdmin /> <span className="btn-text">Admin</span>
                        </Link>
                    )}

                    <button onClick={toggleMode} className="navbar-btn navbar-icon" title="Changer de mode">
                        {settings.mode === 'dark' ? <IconSun /> : <IconMoon />}
                    </button>

                    <button
                        onClick={() => setSettingsOpen(true)}
                        className="navbar-btn navbar-icon"
                        title="Personnalisation"
                    >
                        <IconSettings />
                    </button>

                    <button onClick={handleLogout} className="navbar-btn navbar-logout">
                        <IconLogout /> <span className="btn-text">Déconnexion</span>
                    </button>
                </div>
            </nav>

            <Settings open={settingsOpen} onClose={() => setSettingsOpen(false)} />
        </>
    );
}

export default Navbar;
