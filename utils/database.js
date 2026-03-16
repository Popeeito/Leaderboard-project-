const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({
    path: path.resolve(__dirname, '../config.env'),
    quiet: true
});

function getDatabaseUri() {
    const databaseUri = process.env.DB && process.env.DB.trim();

    if (!databaseUri) {
        throw new Error('Missing DB connection string in config.env');
    }

    return databaseUri;
}

function formatDatabaseError(error) {
    const message = error && error.message ? error.message : 'Unknown database error';

    if (message.includes('bad auth')) {
        return `${message}. Check the MongoDB Atlas database username/password in config.env, confirm the database user still exists, and URL-encode the password if it contains special characters.`;
    }

    if (message.includes('querySrv') || message.includes('ENOTFOUND') || message.includes('ECONNREFUSED')) {
        return `${message}. The MongoDB Atlas host could not be reached from this environment. Verify your internet connection, DNS, firewall/VPN settings, and Atlas Network Access/IP allowlist.`;
    }

    return message;
}

async function connectToDatabase() {
    return mongoose.connect(getDatabaseUri());
}

module.exports = {
    connectToDatabase,
    formatDatabaseError
};
