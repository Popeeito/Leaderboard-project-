const mongoose = require('mongoose');
const bcrypt = require('bcrypt');
const { connectToDatabase, formatDatabaseError } = require('../utils/database');

const Player = require('../models/player-model');
const Score = require('../models/score-model');
const Game = require('../models/game-model');
const PlayerReview = require('../models/player-review-model');
const Announcement = require('../models/announcement-model');
const GameComment = require('../models/game-comment-model');

// Sample data as provided in your original seed.js file

const players = [
    { username: 'admin', email: 'admin@game.com', password: 'admin123', role: 'admin' },
    { username: 'alice', email: 'alice@game.com', password: 'alice123', role: 'player' },
    { username: 'bob', email: 'bob@game.com', password: 'bob12345', role: 'player' },
    { username: 'charlie', email: 'charlie@game.com', password: 'charlie1', role: 'player' },
    { username: 'diana', email: 'diana@game.com', password: 'diana123', role: 'player' }
];

const scores = [
    { playerUsername: 'alice', gameName: 'Space Invaders', score: 9500, difficulty: 'hard', playedAt: new Date('2026-01-12T10:00:00Z') },
    { playerUsername: 'bob', gameName: 'Space Invaders', score: 8200, difficulty: 'medium', playedAt: new Date('2026-01-18T14:00:00Z') },
    { playerUsername: 'charlie', gameName: 'Pac-Man', score: 7800, difficulty: 'easy', playedAt: new Date('2026-02-03T09:30:00Z') },
    { playerUsername: 'diana', gameName: 'Tetris', score: 12000, difficulty: 'hard', playedAt: new Date('2026-02-20T16:45:00Z') },
    { playerUsername: 'alice', gameName: 'Tetris', score: 11000, difficulty: 'medium', playedAt: new Date('2026-03-02T11:15:00Z') },
    { playerUsername: 'bob', gameName: 'Pac-Man', score: 6500, difficulty: 'hard', playedAt: new Date('2026-03-08T13:20:00Z') },
    { playerUsername: 'charlie', gameName: 'Space Invaders', score: 5000, difficulty: 'easy', playedAt: new Date('2026-03-14T08:10:00Z') },
    { playerUsername: 'diana', gameName: 'Pac-Man', score: 9000, difficulty: 'medium', playedAt: new Date('2026-03-21T17:05:00Z') },
    { playerUsername: 'alice', gameName: 'Pac-Man', score: 8800, difficulty: 'hard', playedAt: new Date('2026-03-28T08:00:00Z') },
    { playerUsername: 'bob', gameName: 'Tetris', score: 10500, difficulty: 'medium', playedAt: new Date('2026-03-28T11:30:00Z') },
    { playerUsername: 'charlie', gameName: 'Tetris', score: 7200, difficulty: 'easy', playedAt: new Date('2026-03-28T15:45:00Z') },
    { playerUsername: 'diana', gameName: 'Space Invaders', score: 11500, difficulty: 'hard', playedAt: new Date('2026-03-28T19:00:00Z') }
];

const games = [
    {
        name: 'Space Invaders',
        description: 'A classic arcade game where you defend Earth from alien invaders.',
        developer: 'Taito',
        releaseYear: 1978
    },
    {
        name: 'Pac-Man',
        description: 'A maze-chase game where you control Pac-Man to eat pellets and avoid ghosts.',
        developer: 'Namco',
        releaseYear: 1980
    },
    {
        name: 'Tetris',
        description: 'A tile-matching puzzle game where players complete lines by filling them with falling blocks.',
        developer: 'Alexey Pajitnov',
        releaseYear: 1984
    }
];

const gameComments = [
    {
        gameTitle: 'Space Invaders',
        author: 'alice',
        comments: 'Space Invaders was so ahead of its time, simple but challenging!'
    },
    {
        gameTitle: 'Pac-Man',
        author: 'bob',
        comments: 'Pac-Man is one of the most iconic games ever! Classic fun.'
    },
    {
        gameTitle: 'Tetris',
        author: 'charlie',
        comments: 'Tetris is the ultimate puzzle game. Endless hours of fun!'
    }
];

const announcements = [
    // ─────────────── UPDATES ───────────────
    {
        title: "New Leaderboard System Launched!",
        content: "We've completely revamped the leaderboard system! Players can now view difficulty-weighted rankings, per-game leaderboards, and overall player standings. Check out your new stats today!",
        authorUsername: "admin",
        category: "update",
        isPinned: true,
        createdAt: new Date("2025-01-15T10:00:00Z")
    },
    {
        title: "Player Review Feature Now Live",
        content: "You can now leave reviews for fellow players! Rate your teammates, share feedback, and build your reputation within the community. Navigate to any player's profile to get started.",
        authorUsername: "admin",
        category: "update",
        isPinned: false,
        createdAt: new Date("2025-02-01T14:30:00Z")
    },
    {
        title: "Difficulty Multiplier Adjustments",
        content: "We've rebalanced the difficulty multipliers for score calculations. Easy remains at 1.0x, Medium has been adjusted to 1.5x, and Hard now awards a 2.0x multiplier. Leaderboards have been recalculated accordingly.",
        authorUsername: "admin",
        category: "update",
        isPinned: false,
        createdAt: new Date("2025-02-20T09:00:00Z")
    },
    {
        title: "Profile Customization Options Added",
        content: "Players can now customize their profiles with avatars, bios, and display badges earned from achievements. Show off your gaming personality!",
        authorUsername: "admin",
        category: "update",
        isPinned: false,
        createdAt: new Date("2025-03-10T11:00:00Z")
    },
 
    // ─────────────── EVENTS ───────────────
    {
        title: "Space Invaders Weekend Tournament",
        content: "Join us this Saturday and Sunday for the ultimate Space Invaders showdown! Top 3 players on the hard difficulty leaderboard will receive exclusive badges and bonus points. Registration opens Friday at 6 PM.",
        authorUsername: "admin",
        category: "event",
        isPinned: true,
        createdAt: new Date("2025-03-05T16:00:00Z")
    },
    {
        title: "Pac-Man Community Challenge",
        content: "Can the community collectively score 1,000,000 points in Pac-Man this month? Every score submitted counts toward the goal. If we hit the target, all participants unlock the 'Pac-Master' badge!",
        authorUsername: "admin",
        category: "event",
        isPinned: false,
        createdAt: new Date("2025-03-15T08:00:00Z")
    },
    {
        title: "Tetris Marathon — 24-Hour Stream Event",
        content: "Our top-ranked Tetris players will be competing in a 24-hour marathon stream on April 5th. Watch live, cheer on your favorites, and participate in chat giveaways throughout the event!",
        authorUsername: "admin",
        category: "event",
        isPinned: false,
        createdAt: new Date("2025-03-28T12:00:00Z")
    },
    {
        title: "Spring Championship 2025",
        content: "The Spring Championship is here! Compete across all three games — Space Invaders, Pac-Man, and Tetris — for the title of Ultimate Gamer. Qualifying rounds begin April 14th. Only hard difficulty scores count!",
        authorUsername: "admin",
        category: "event",
        isPinned: true,
        createdAt: new Date("2025-04-01T10:00:00Z")
    },
 
    // ─────────────── MAINTENANCE ───────────────
    {
        title: "Scheduled Server Maintenance — Jan 20",
        content: "Our servers will undergo routine maintenance on January 20th from 2:00 AM to 6:00 AM UTC. During this window, the platform will be temporarily unavailable. All progress will be saved automatically before the downtime begins.",
        authorUsername: "admin",
        category: "maintenance",
        isPinned: false,
        createdAt: new Date("2025-01-18T15:00:00Z")
    },
    {
        title: "Database Migration Notice",
        content: "We will be migrating our database infrastructure on February 10th to improve performance and reliability. Expected downtime is 1-2 hours starting at 3:00 AM UTC. Score submissions will be temporarily disabled.",
        authorUsername: "admin",
        category: "maintenance",
        isPinned: false,
        createdAt: new Date("2025-02-08T10:00:00Z")
    },
    {
        title: "Emergency Hotfix Applied",
        content: "A critical bug was discovered that caused some scores on hard difficulty to not apply the correct multiplier. The issue has been patched and all affected scores have been recalculated. We apologize for the inconvenience.",
        authorUsername: "admin",
        category: "maintenance",
        isPinned: false,
        createdAt: new Date("2025-03-02T22:30:00Z")
    },
    {
        title: "Upcoming Security Update — April 12",
        content: "A mandatory security update will be deployed on April 12th at 1:00 AM UTC. The platform will be in read-only mode for approximately 30 minutes. You will not be able to submit scores or reviews during this period.",
        authorUsername: "admin",
        category: "maintenance",
        isPinned: true,
        createdAt: new Date("2025-04-10T09:00:00Z")
    }
];

const playerReviews = [
    {
        reviewerUsername: "alice",
        revieweeUsername: "bob",
        rating: 5,
        comments: "Great team player, always communicates well and supports teammates."
    },
    {
        reviewerUsername: "bob",
        revieweeUsername: "charlie",
        rating: 3,
        comments: "Very skilled but needs to work on positioning during defense."
    },
    {
        reviewerUsername: "charlie",
        revieweeUsername: "diana",
        rating: 5,
        comments: "Excellent leader on the field, keeps the team motivated."
    },
    {
        reviewerUsername: "diana",
        revieweeUsername: "alice",
        rating: 4,
        comments: "Consistently performs well under pressure, a real asset to the team."
    },
    {
        reviewerUsername: "alice",
        revieweeUsername: "charlie",
        rating: 3,
        comments: "Good stamina and speed, but could improve passing accuracy."
    },
    {
        reviewerUsername: "bob",
        revieweeUsername: "diana",
        rating: 4,
        comments: "Very creative plays, but sometimes takes unnecessary risks."
    },
    {
        reviewerUsername: "charlie",
        revieweeUsername: "alice",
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
        await PlayerReview.deleteMany({});
        await Announcement.deleteMany({});
        await GameComment.deleteMany({});
        console.log("Existing data cleared");

        // Hash passwords for each player
        const hashedPlayers = await Promise.all(players.map(async (player) => {
            const hashedPassword = await bcrypt.hash(player.password, 10);  // 10 is the salt rounds
            return { ...player, password: hashedPassword };  // Replace the plain password with the hashed one
        }));

        // Insert sample players with hashed passwords
        const insertedPlayers = await Player.insertMany(hashedPlayers);
        console.log("Sample players inserted");

        // Insert sample games and retrieve the inserted games with _id
        const insertedGames = await Game.insertMany(games);
        console.log("Sample games inserted");

        const playerIdsByUsername = {};
        insertedPlayers.forEach((player) => {
            playerIdsByUsername[player.username] = player._id;
        });

        const gameIdsByName = {};
        insertedGames.forEach((game) => {
            gameIdsByName[game.name] = game._id;
        });

        const scoreDocuments = scores.map((scoreEntry) => ({
            playerId: playerIdsByUsername[scoreEntry.playerUsername],
            gameId: gameIdsByName[scoreEntry.gameName],
            score: scoreEntry.score,
            difficulty: scoreEntry.difficulty,
            playedAt: scoreEntry.playedAt,
            createdAt: scoreEntry.playedAt
        }));

        // Insert sample scores
        await Score.insertMany(scoreDocuments);
        console.log("Sample scores inserted");

        // Insert sample reviews
        const reviewDocuments = playerReviews.map((review) => ({
            reviewerId: playerIdsByUsername[review.reviewerUsername] || null,
            reviewerName: review.reviewerUsername,
            revieweeId: playerIdsByUsername[review.revieweeUsername] || null,
            revieweeName: review.revieweeUsername,
            rating: review.rating,
            comments: review.comments
        }));

        await PlayerReview.insertMany(reviewDocuments);
        console.log("Sample reviews inserted");

        // Insert Announcements
        const announcementDocuments = announcements.map((announcement) => ({
            title: announcement.title,
            content: announcement.content,
            authorId: playerIdsByUsername[announcement.authorUsername] || null,
            authorName: announcement.authorUsername || 'Unknown Admin',
            category: announcement.category,
            isPinned: announcement.isPinned,
            createdAt: announcement.createdAt
        }));

        await Announcement.insertMany(announcementDocuments);
        console.log("Sample announcements inserted");

        // Insert Game Comments, associating each with the correct gameId
        const gameCommentsWithIds = gameComments.map(comment => {
            // Find the corresponding game inserted and use its _id as gameId
            const game = insertedGames.find(game => game.name === comment.gameTitle);
            return {
                gameId: game._id,  // Use the gameId (ObjectId) from the inserted game
                author: comment.author,
                comments: comment.comments
            };
        });

        await GameComment.insertMany(gameCommentsWithIds);
        console.log("Sample game comments inserted");

        console.log("Database seeded successfully!");
        process.exit(0);
    } catch (error) {
        console.error("Seeding failed:", formatDatabaseError(error));
        process.exit(1);
    }
}

seedDB();
