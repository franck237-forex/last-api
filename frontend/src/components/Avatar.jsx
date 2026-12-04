import { useState, useRef, useEffect } from 'react';

const STORAGE_KEY = 'todo-avatar';

/**
 * Avatar circulaire
 * - Accepte tout type d'image (accept="image/*")
 * - L'image est convertie en DataURL et stockée dans le localStorage
 *   de l'appareil (persiste entre les sessions)
 * - Affichage : image si importée, sinon initiales
 * - Bouton explicite « Importer » / « Changer » + bouton « Retirer »
 */
function Avatar({ user, size = 40, onChange }) {
    const [avatar, setAvatar] = useState('');
    const [showRemove, setShowRemove] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const fileRef = useRef(null);

    // Charge l'avatar sauvegardé au montage
    useEffect(() => {
        try {
            const saved = localStorage.getItem(STORAGE_KEY);
            setAvatar(saved || '');
        } catch {}
    }, []);

    // Initiales à partir du nom/email
    const initials = (() => {
        const name = user?.name || user?.email || 'U';
        return name
            .trim()
            .split(/\s+/)
            .map((w) => w[0])
            .slice(0, 2)
            .join('')
            .toUpperCase();
    })();

    // Couleur par défaut selon les initiales
    const bgColor = (() => {
        const palette = ['#6366f1', '#8b5cf6', '#0ea5e9', '#10b981', '#f59e0b', '#ec4899', '#ef4444'];
        const sum = (initials || 'U').split('').reduce((a, c) => a + c.charCodeAt(0), 0);
        return palette[sum % palette.length];
    })();

    const flash = (msg, isErr) => {
        if (isErr) setError(msg);
        else setSuccess(msg);
        setTimeout(() => { setError(''); setSuccess(''); }, 2500);
    };

    const handleFile = (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        setError('');
        setSuccess('');

        // Vérifie que c'est une image
        if (!file.type.startsWith('image/')) {
            flash("Format d'image non pris en charge", true);
            return;
        }

        const reader = new FileReader();
        reader.onload = () => {
            const img = new Image();
            img.onload = () => {
                try {
                    // Réduit la taille pour ne pas saturer le localStorage
                    const maxDim = 256;
                    const scale = Math.min(1, maxDim / Math.max(img.width, img.height));
                    const canvas = document.createElement('canvas');
                    canvas.width = Math.round(img.width * scale);
                    canvas.height = Math.round(img.height * scale);
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                    const dataUrl = canvas.toDataURL('image/jpeg', 0.86);

                    localStorage.setItem(STORAGE_KEY, dataUrl);
                    setAvatar(dataUrl);
                    onChange && onChange(dataUrl);
                    flash('Photo importée', false);
                } catch {
                    flash("Image trop lourde, choisis une plus petite", true);
                }
                e.target.value = '';
            };
            img.onerror = () => { flash('Image invalide', true); e.target.value = ''; };
            img.src = reader.result;
        };
        reader.onerror = () => { flash("Lecture de l'image impossible", true); e.target.value = ''; };
        reader.readAsDataURL(file);
    };

    const handleRemove = () => {
        localStorage.removeItem(STORAGE_KEY);
        setAvatar('');
        onChange && onChange('');
        flash('Avatar retiré', false);
    };

    // Ouvre la fenêtre de sélection de fichier
    const pickFile = () => {
        fileRef.current && fileRef.current.click();
    };

    return (
        <div className="avatar-wrap" style={{ width: size, height: size }}>
            {/* Cercle cliquable */}
            <div
                className={"avatar " + (avatar ? 'has-image' : '')}
                onClick={pickFile}
                title={avatar ? "Clique pour changer la photo" : "Clique pour importer une photo"}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pickFile(); } }}
                style={{ width: size, height: size, fontSize: size * 0.38 }}
            >
                {avatar ? (
                    <img src={avatar} alt="avatar" className="avatar-img" />
                ) : (
                    <span className="avatar-initials" style={{ background: bgColor }}>
                        {initials}
                    </span>
                )}

                {/* Indicateur cliquable (SVG) — pointer-events:none pour ne pas bloquer le clic */}
                <span className="avatar-overlay" style={{ pointerEvents: 'none' }}>
                    <svg viewBox="0 0 24 24" width={size * 0.3} height={size * 0.3} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                        <circle cx="12" cy="13" r="4" />
                    </svg>
                </span>
            </div>

            {/* Bouton retirer (apparaît au survol si image présente) */}
            {avatar && (
                <button
                    className={"avatar-remove " + (showRemove ? 'show' : '')}
                    onClick={(e) => { e.stopPropagation(); handleRemove(); }}
                    onMouseEnter={() => setShowRemove(true)}
                    onMouseLeave={() => setShowRemove(false)}
                    title="Retirer la photo"
                    aria-label="Retirer la photo"
                >
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round">
                        <line x1="18" y1="6" x2="6" y2="18" />
                        <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
            )}

            <input
                ref={fileRef}
                type="file"
                accept="image/*"
                onChange={handleFile}
                style={{ display: 'none' }}
            />

            {/* Feedback visible */}
            {error && <div className="avatar-feedback avatar-feedback-err">{error}</div>}
            {success && <div className="avatar-feedback avatar-feedback-ok">{success}</div>}
        </div>
    );
}

export default Avatar;
