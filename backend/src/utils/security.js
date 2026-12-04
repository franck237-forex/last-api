// Validations de sécurité simples

// Vérifie que la chaîne est une email valide
const isValidEmail = (email) => {
    return /^\S+@\S+\.\S+$/.test(email);
};

// S'assure que la chaîne ne contient pas de caractères dangereux (basic XSS guard)
const sanitize = (str) => {
    if (!str) return '';
    return String(str)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#039;');
};

module.exports = { isValidEmail, sanitize };
