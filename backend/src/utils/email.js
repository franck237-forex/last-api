const nodemailer = require('nodemailer');

/**
 * Service d'email configurable.
 * Deux providers, choisis via EMAIL_PROVIDER :
 *   - "gmail"  : SMTP Gmail via Nodemailer  (provider par defaut)
 *   - "brevo"  : API REST Brevo (HTTPS 443)
 *
 * Configuration Gmail (SMTP) :
 *   EMAIL_PROVIDER=gmail
 *   GMAIL_USER=arthurhacker90@gmail.com
 *   GMAIL_APP_PASSWORD=xxxx xxxx xxxx xxxx
 *   MAIL_FROM=To-Do App <arthurhacker90@gmail.com>
 *
 * Configuration Brevo (API REST) :
 *   EMAIL_PROVIDER=brevo
 *   BREVO_USER=arthurhacker90@gmail.com
 *   BREVO_API_KEY=xkeysib-...
 *   MAIL_FROM=To-Do App <arthurhacker90@gmail.com>
 */

const PROVIDER = (process.env.EMAIL_PROVIDER || 'gmail').toLowerCase();
const MAIL_FROM = process.env.MAIL_FROM;

let _transporter = null;

// ---- Transport SMTP (Gmail) ----
const getSmtpTransporter = () => {
    if (_transporter) return _transporter;
    const user = process.env.GMAIL_USER;
    const pass = process.env.GMAIL_APP_PASSWORD;
    if (!user || !pass) return null;

    _transporter = nodemailer.createTransport({
        host: 'smtp.gmail.com',
        port: 587,
        secure: false,
        requireTLS: true,
        // Force IPv4 : sur les plateformes cloud (Railway/Render), l'IPv6
        // est souvent bloqué et cause des « connection timeout ».
        family: 4,
        auth: { user, pass },
        // Timeouts longs : Gmail peut etre lent, eviter les timeouts prematurés
        // (un timeout ici peut arriver APRES que l'email a deja été envoyé)
        connectionTimeout: 60000,
        greetingTimeout: 30000,
        socketTimeout: 60000,
        // Relance une connexion propre en cas d'échec
        pool: false,
    });
    return _transporter;
};

// ---- Envoi via API REST Brevo ----
const sendViaBrevoApi = async (to, subject, html) => {
    const apiKey = process.env.BREVO_API_KEY;
    const senderEmail = process.env.BREVO_USER;
    if (!apiKey || !senderEmail) {
        throw new Error('BREVO_API_KEY / BREVO_USER non configurés.');
    }

    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
        method: 'POST',
        headers: {
            Accept: 'application/json',
            'Content-Type': 'application/json',
            'api-key': apiKey,
        },
        body: JSON.stringify({
            sender: { email: senderEmail, name: 'To-Do App' },
            to: [{ email: to }],
            subject,
            htmlContent: html,
        }),
    });

    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
        throw new Error(`Brevo API refusée (${res.status}) : ${data.message || JSON.stringify(data)}`);
    }
    return data;
};

/**
 * Envoie un email via le provider configuré.
 * En cas d'echec, lance une erreur explicite (capturee par les controleurs).
 */
const sendEmail = async (to, subject, html) => {
    try {
        if (PROVIDER === 'brevo') {
            const info = await sendViaBrevoApi(to, subject, html);
            return info;
        }

        // Provider par defaut : gmail SMTP
        const transporter = getSmtpTransporter();
        if (!transporter) {
            console.warn('⚠️  GMAIL_USER / GMAIL_APP_PASSWORD non configurés. Mode dev (email loggué).');
            console.log(`[EMAIL DEV] À: ${to} | Sujet: ${subject}\n${html}`);
            return { dev: true };
        }
        const info = await transporter.sendMail({ from: MAIL_FROM, to, subject, html });
        // Seulement un vrai rejet (tableau non vide) est une erreur
        if (info && info.rejected && info.rejected.length > 0) {
            throw new Error(`Email refusé : ${info.rejected.join(', ')}`);
        }
        return info;
    } catch (err) {
        // Reraje l'erreur pour que le controleur puisse la surfacer
        throw new Error(`Envoi email echoue [${PROVIDER}] : ${err.message}`);
    }
};

/**
 * Envoie le code OTP de verification (email HTML stylé).
 */
const sendOtpEmail = async (to, code) => {
    const html = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: auto; background: #0f172a; color: #e4e4e7; border-radius: 16px; overflow: hidden;">
        <div style="background: linear-gradient(135deg, #8b5cf6, #6366f1); padding: 24px; text-align: center;">
            <div style="font-size: 32px;">✅</div>
            <h1 style="margin: 8px 0 4px; color: #fff; font-size: 20px;">To-Do App</h1>
            <p style="margin: 0; color: rgba(255,255,255,0.8); font-size: 13px;">Vérification de votre email</p>
        </div>
        <div style="padding: 28px 24px; text-align: center;">
            <p style="margin: 0 0 18px; font-size: 14px; color: #cbd5e1;">
                Utilisez le code suivant pour vérifier votre adresse email et vous connecter :
            </p>
            <div style="font-size: 36px; font-weight: 800; letter-spacing: 12px; color: #fff; background: rgba(139,92,246,0.15); border: 1px dashed #8b5cf6; border-radius: 12px; padding: 16px 8px; margin-bottom: 20px;">
                ${code}
            </div>
            <p style="margin: 0 0 8px; font-size: 12px; color: #64748b;">
                Ce code expire dans <strong style="color:#cbd5e1;">10 minutes</strong>.
            </p>
            <p style="margin: 0; font-size: 12px; color: #64748b;">
                Si vous n'avez pas demandé cette vérification, ignorez cet email.
            </p>
        </div>
    </div>`;
    return sendEmail(to, 'Code de vérification To-Do App', html);
};

module.exports = { sendEmail, sendOtpEmail };
