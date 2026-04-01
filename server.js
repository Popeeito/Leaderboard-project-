const path = require('path');
const express = require('express');
const { connectToDatabase, formatDatabaseError } = require('./utils/database');
const session = require('express-session');

// Import route files
const playerRoutes = require('./routes/player-routes');
const scoreRoutes = require('./routes/score-routes');
const gameRoutes = require('./routes/game-routes');
const authRoutes = require('./routes/auth-routes');
const leaderboardRoutes = require('./routes/leaderboard-routes');
const reviewRoutes = require('./routes/review-routes');
const gameCommentRoutes = require('./routes/game-comment-routes');
const announcementRoutes = require('./routes/announcement-routes');

// Create an Express server object
const server = express();
const viewsPath = path.join(__dirname, 'views');
const publicPath = path.join(__dirname, 'public');

// Middleware to parse form data and JSON
server.use(express.urlencoded({ extended: true }));
server.use(express.json());

// Set EJS as the template engine
server.set('view engine', 'ejs');
server.set('views', viewsPath);

// Set up session management
const secret = process.env.SECRET;
server.use(session({
    secret: secret,
    resave: false,
    saveUninitialized: false
})); 

// Serve static files from the 'public' folder
server.use(express.static(publicPath));

// Use route files
server.use(playerRoutes);
server.use(scoreRoutes);
server.use(gameRoutes);
server.use(authRoutes);
server.use(leaderboardRoutes);
server.use(reviewRoutes);
server.use(gameCommentRoutes);
server.use(announcementRoutes);

// Route for the home page (index.html)
server.get('/index.html', (req, res) => {
    res.sendFile(path.join(publicPath, 'index.html'));
});

// async function to connect to DB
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
    const hostname = "localhost"; // Define server hostname
    const port = 8000; // Define port number

    // Start the server and listen on the specified hostname and port
    server.listen(port, hostname, () => {
        console.log(`Server running at http://${hostname}:${port}/`);
    });
}

// call connectDB first and when connection is ready, we start the web server
connectDB().then(startServer);
