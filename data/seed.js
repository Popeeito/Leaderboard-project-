const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { connectToDatabase, formatDatabaseError } = require('../utils/database');

const Player = require('../models/player-model');
const Score = require('../models/score-model');
const Game = require('../models/game-model');
const LeaderboardEntry = require('../models/leaderboard-entry-model');
const PlayerReview = require('../models/player-review-model')

// Sample player data with plaintext passwords
const players = [
    { username: 'admin', email: 'admin@game.com', password: 'admin123', role: 'admin' },
    { username: 'alice', email: 'alice@game.com', password: 'alice123', role: 'player' },
    { username: 'bob', email: 'bob@game.com', password: 'bob12345', role: 'player' },
    { username: 'charlie', email: 'charlie@game.com', password: 'charlie1', role: 'player' },
    { username: 'diana', email: 'diana@game.com', password: 'diana123', role: 'player' }
];

// Sample score data
const scores = [
    { playerName: 'alice', gameName: 'Space Invaders', score: 9500, difficulty: 'hard' },
    { playerName: 'bob', gameName: 'Space Invaders', score: 8200, difficulty: 'medium' },
    { playerName: 'charlie', gameName: 'Pac-Man', score: 7800, difficulty: 'easy' },
    { playerName: 'diana', gameName: 'Tetris', score: 12000, difficulty: 'hard' },
    { playerName: 'alice', gameName: 'Tetris', score: 11000, difficulty: 'medium' },
    { playerName: 'bob', gameName: 'Pac-Man', score: 6500, difficulty: 'hard' },
    { playerName: 'charlie', gameName: 'Space Invaders', score: 5000, difficulty: 'easy' },
    { playerName: 'diana', gameName: 'Pac-Man', score: 9000, difficulty: 'medium' },
    { playerName: 'alice', gameName: 'Pac-Man', score: 8800, difficulty: 'hard' },
    { playerName: 'bob', gameName: 'Tetris', score: 10500, difficulty: 'medium' },
    { playerName: 'charlie', gameName: 'Tetris', score: 7200, difficulty: 'easy' },
    { playerName: 'diana', gameName: 'Space Invaders', score: 11500, difficulty: 'hard' }
];

// Sample leaderboard entry data
const leaderboardEntries = scores.map(score => ({ ...score }));

// Sample game data
const games = [
    { name: 'Space Invaders' },
    { name: 'Pac-Man' },
    { name: 'Tetris' }
];

// Sample review data
const playerReviews = [
    {
        reviewer: "alice",
        reviewee: "bob",
        rating: 5,
        comments: "Great team player, always communicates well and supports teammates."
    },
    {
        reviewer: "bob",
        reviewee: "charlie",
        rating: 3,
        comments: "Very skilled but needs to work on positioning during defense."
    },
    {
        reviewer: "charlie",
        reviewee: "diana",
        rating: 5,
        comments: "Excellent leader on the field, keeps the team motivated."
    },
    {
        reviewer: "diana",
        reviewee: "alice",
        rating: 4,
        comments: "Consistently performs well under pressure, a real asset to the team."
    },
    {
        reviewer: "alice",
        reviewee: "charlie",
        rating: 3,
        comments: "Good stamina and speed, but could improve passing accuracy."
    },
    {
        reviewer: "bob",
        reviewee: "diana",
        rating: 4,
        comments: "Very creative plays, but sometimes takes unnecessary risks."
    },
    {
        reviewer: "charlie",
        reviewee: "alice",
        rating: 5,
        comments: "Always punctual and well-prepared, sets a great example for the team."
    }
];

// Async function to seed the database
async function seedDB() {
    try {
        await connectToDatabase();
        console.log("MongoDB connected successfully");

        // Clear existing data
        await Player.deleteMany({});
        await Score.deleteMany({});
        await Game.deleteMany({});
        await LeaderboardEntry.deleteMany({});
        await PlayerReview.deleteMany({});
        console.log("Existing data cleared");

        // Hash passwords for each player
        const hashedPlayers = await Promise.all(players.map(async (player) => {
            // Hash the password before saving
            const hashedPassword = await bcrypt.hash(player.password, 10);  // 10 is the salt rounds
            return { ...player, password: hashedPassword };  // Replace the plain password with the hashed one
        }));

        // Insert sample players with hashed passwords
        await Player.insertMany(hashedPlayers);
        console.log("Sample players inserted");

        // Insert sample games
        await Game.insertMany(games);
        console.log("Sample games inserted");

        // Insert sample scores
        await Score.insertMany(scores);
        console.log("Sample scores inserted");

        // Insert sample leaderboard entries
        await LeaderboardEntry.insertMany(leaderboardEntries);
        console.log("Sample leaderboard entries inserted");

        // Insert sample reviews
        await PlayerReview.insertMany(playerReviews);
        console.log("Sample reviews inserted");

        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", formatDatabaseError(error));
        process.exit(1);
    }
}

seedDB();