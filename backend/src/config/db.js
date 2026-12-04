const mongoose = require('mongoose');

const connectDB = async () => {
    const uri = process.env.MONGO_URI;

    // Message explicite si la variable n'est pas chargée
    if (!uri) {
        console.error('❌ MONGO_URI est indéfini.');
        console.error('   Vérifie que le fichier .env existe dans le dossier backend/ et contient :');
        console.error('     MONGO_URI=mongodb+srv://...');
        console.error('   Astuce : lance `node -e "require(\'dotenv\').config(); console.log(process.env.MONGO_URI)"` pour vérifier.');
        process.exit(1);
    }

    try {
        const conn = await mongoose.connect(uri);
        console.log(`✅ Connexion MongoDB réussie : ${conn.connection.host}`);
    } catch (error) {
        console.error('❌ Erreur de connexion MongoDB:', error.message);
        process.exit(1);
    }
};

module.exports = connectDB;
