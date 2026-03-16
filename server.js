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