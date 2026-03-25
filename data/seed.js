const mongoose = require('mongoose');
const { connectToDatabase, formatDatabaseError } = require('../utils/database');

const Player = require('../models/player-model');
const Score = require('../models/score-model');
const Game = require('../models/game-model');
const LeaderboardEntry = require('../models/leaderboard-entry-model');

// Sample player data
const players = [
    {
        username: 'admin',
        email: 'admin@game.com',
        password: 'admin123',
        role: 'admin'
    },
    {
        username: 'alice',
        email: 'alice@game.com',
        password: 'alice123',
        role: 'player'
    },
    {
        username: 'bob',
        email: 'bob@game.com',
        password: 'bob12345',
        role: 'player'
    },
    {
        username: 'charlie',
        email: 'charlie@game.com',
        password: 'charlie1',
        role: 'player'
    },
    {
        username: 'diana',
        email: 'diana@game.com',
        password: 'diana123',
        role: 'player'
    }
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

// async function to seed the database
async function seedDB() {
    try {
        await connectToDatabase();
        console.log("MongoDB connected successfully");

        // Clear existing data
        await Player.deleteMany({});
        await Score.deleteMany({});
        await Game.deleteMany({});
        await LeaderboardEntry.deleteMany({});
        console.log("Existing data cleared");

        // Insert sample players
        await Player.insertMany(players);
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

        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", formatDatabaseError(error));
        process.exit(1);
    }
}

seedDB();
