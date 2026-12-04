// Script : créer ou mettre à jour le compte super admin
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../src/models/User');

const ADMIN_EMAIL = process.env.ADMIN_EMAIL || 'admin@todo-app.com';
const ADMIN_NAME = process.env.ADMIN_NAME || 'Administrateur';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'Admin@2026!Secure';

async function createAdmin() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('✅ Connexion MongoDB établie');

        const existing = await User.findOne({ email: ADMIN_EMAIL.toLowerCase() });

        if (existing) {
            existing.role = 'admin';
            existing.verified = true;
            await existing.save();
            console.log(`🔄 Compte admin mis à jour : ${ADMIN_EMAIL}`);
        } else {
            const admin = await User.create({
                name: ADMIN_NAME,
                email: ADMIN_EMAIL.toLowerCase(),
                password: ADMIN_PASSWORD,
                role: 'admin',
                verified: true,
            });
            console.log(`✅ Compte admin créé : ${ADMIN_EMAIL}`);
            console.log(`   Mot de passe : ${ADMIN_PASSWORD}`);
        }

        console.log('\n✅ Terminé.');
        process.exit(0);
    } catch (err) {
        console.error('❌ Erreur :', err.message);
        process.exit(1);
    }
}

createAdmin();
