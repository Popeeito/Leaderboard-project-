// Main application entry point. This file configures Express, shared middleware,
// route modules, and the database startup sequence.
const path = require('path');
const express = require('express');
const { connectToDatabase, formatDatabaseError } = require('./utils/database');
const session = require('express-session');

// Each route file registers one feature area of the application.
const playerRoutes = require('./routes/player-routes');
const scoreRoutes = require('./routes/score-routes');
const gameRoutes = require('./routes/game-routes');
const authRoutes = require('./routes/auth-routes');
const leaderboardRoutes = require('./routes/leaderboard-routes');
const reviewRoutes = require('./routes/review-routes');
const gameCommentRoutes = require('./routes/game-comment-routes');
const announcementRoutes = require('./routes/announcement-routes');

const server = express();
const viewsPath = path.join(__dirname, 'views');
const publicPath = path.join(__dirname, 'public');

// Parse both standard HTML form submissions and JSON request bodies.
server.use(express.urlencoded({ extended: true }));
server.use(express.json());

// EJS templates are stored in /views and used for all dynamic pages.
server.set('view engine', 'ejs');
server.set('views', viewsPath);

// Session data stores the current logged-in user between requests.
const secret = process.env.SECRET;
server.use(session({
    secret: secret,
    resave: false,
    saveUninitialized: false
})); 

// Static assets such as index.html, CSS, and client-side scripts are served here.
server.use(express.static(publicPath));

// Register feature routes after shared middleware has been configured.
server.use(playerRoutes);
server.use(scoreRoutes);
server.use(gameRoutes);
server.use(authRoutes);
server.use(leaderboardRoutes);
server.use(reviewRoutes);
server.use(gameCommentRoutes);
server.use(announcementRoutes);

// Keep the landing page available at the coursework-friendly /index.html path.
server.get('/index.html', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

// The server only starts listening after MongoDB is reachable.
async function connectDB() {
    try {
        await connectToDatabase();
        console.log("MongoDB connected successfully");
    } catch (error) {
        console.error("MongoDB connection failed:", formatDatabaseError(error));
        process.exit(1);
    }
}

function startServer() {
    const hostname = "localhost";
    const port = 8000;

    server.listen(port, hostname, () => {
        console.log(`Server running at http://${hostname}:${port}/`);
    });
}

// Connecting first prevents the app from accepting requests before its data layer is ready.
connectDB().then(startServer);
