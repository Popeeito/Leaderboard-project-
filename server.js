<<<<<<< HEAD
const express = require('express');
const { connectToDatabase, formatDatabaseError } = require('./utils/database');

// Import route files
const playerRoutes = require('./routes/player-routes');
const scoreRoutes = require('./routes/score-routes');
const authRoutes = require('./routes/auth-routes');
const leaderboardRoutes = require('./routes/leaderboard-routes');

// Create an Express server object
const server = express();

// Middleware to parse form data and JSON
server.use(express.urlencoded({ extended: true }));
server.use(express.json());

// Set EJS as the template engine
server.set('view engine', 'ejs');
server.set('views', './views');

// Serve static files from the 'public' folder
server.use(express.static('public'));

// Use route files
server.use(playerRoutes);
server.use(scoreRoutes);
server.use(authRoutes);
server.use(leaderboardRoutes);

// Route for the home page (index.html)
server.get('/index.html', (req, res) => {
    res.sendFile(__dirname + '/public/index.html');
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
=======
const express = require("express");
const dotenv = require('dotenv');
const server = express();
const mongoose = require('mongoose');
const path = require("path");

const leaderboardRoutes = require("./routes/leaderboard-routes");

server.use(express.urlencoded({ extended: true }));

// Set EJS as the view engine for rendering dynamic HTML pages
server.set("view engine", "ejs");

server.use(express.json());

server.use("/", express.static(path.join(__dirname, "public")))

// Root Route
server.use("/", leaderboardRoutes);

// Specify the path to the environment variablef file 'config.env'
dotenv.config({ path: './config.env' });

async function connectDB() {
    try {
    await mongoose.connect(process.env.DB);
    console.log("MongoDB connected successfully");
    } catch (error) {
    console.error("MongoDB connection failed:", error.message);
    process.exit(1);
    }
};
function startServer() {
    const hostname = "localhost"; // Define server hostname
    const port = 8000;// Define port number

  // Start the server and listen on the specified hostname and port
    server.listen(port, hostname, () => {
    console.log(`Server running at http://${hostname}:${port}/`);
    });
}

// call connectDB first and when connection is ready we start the web server
connectDB().then(startServer);
>>>>>>> 52a1f4f128d577b8d560d9839106dff10067c789
