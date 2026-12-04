import { createContext, useContext, useEffect, useState, useCallback } from 'react';

// Contexte de thème : mode (dark/light/auto) + couleur d'accent + densité
const ThemeContext = createContext(null);

const ACCENT_PRESETS = {
    violet:  { main: '#8b5cf6', soft: '#7c3aed' },
    bleu:    { main: '#3b82f6', soft: '#2563eb' },
    rose:    { main: '#ec4899', soft: '#db2777' },
    vert:    { main: '#22c55e', soft: '#16a34a' },
    orange:  { main: '#f59e0b', soft: '#d97706' },
    cyan:    { main: '#06b6d4', soft: '#0891b2' },
};

const DEFAULT_SETTINGS = {
    mode: 'dark',          // dark | light
    accent: 'violet',      // clé du preset
    density: 'comfort',    // comfort | compact
    showStats: true,
};

function getInitialSettings() {
    try {
        const stored = localStorage.getItem('theme-settings');
        if (stored) return { ...DEFAULT_SETTINGS, ...JSON.parse(stored) };
    } catch {}
    // Détecte le mode système si auto demandé
    if (window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches) {
        // default reste dark pour coller au design de référence
    }
    return DEFAULT_SETTINGS;
}

export function ThemeProvider({ children }) {
    const [settings, setSettings] = useState(getInitialSettings);

    // Applique les variables CSS sur <html>
    useEffect(() => {
        const root = document.documentElement;
        const preset = ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.violet;

        root.style.setProperty('--accent', preset.main);
        root.style.setProperty('--accent-soft', preset.soft);
        root.setAttribute('data-density', settings.density);

        if (settings.mode === 'light') {
            root.setAttribute('data-theme', 'light');
        } else {
            root.setAttribute('data-theme', 'dark');
        }
    }, [settings]);

    const updateSettings = useCallback((patch) => {
        setSettings((prev) => {
            const next = { ...prev, ...patch };
            try { localStorage.setItem('theme-settings', JSON.stringify(next)); } catch {}
            return next;
        });
    }, []);

    const toggleMode = useCallback(() => {
        updateSettings({ mode: settings.mode === 'dark' ? 'light' : 'dark' });
    }, [settings.mode, updateSettings]);

    const value = {
        settings,
        accentPresets: ACCENT_PRESETS,
        updateSettings,
        toggleMode,
        accent: ACCENT_PRESETS[settings.accent] || ACCENT_PRESETS.violet,
    };

    return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
    const ctx = useContext(ThemeContext);
    if (!ctx) throw new Error('useTheme doit être utilisé dans un ThemeProvider');
    return ctx;
}
