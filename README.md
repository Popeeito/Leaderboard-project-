# Game Scoreboard / Leaderboard

An IS113-style web application built with Node.js, Express, MongoDB, EJS, `express-session`, and `bcrypt`. The codebase follows the lecture structure with separate `routes`, `controllers`, `models`, `views`, middleware, and database utilities.

## Features
- Session-based registration, login, logout, authentication, and authorization
- Admin/player role separation
- CRUD for players, games, scores, announcements, player reviews, and game comments
- Top 10 leaderboard generated directly from score records
- Reference-based MongoDB relationships for scores, announcements, reviews, and game comments
- EJS form rendering with validation and retained user input

## Project Structure
```text
game-scoreboard/
├── controllers/
├── data/
├── middleware/
├── models/
├── public/
├── routes/
├── utils/
├── views/
├── config.env.example
├── package.json
├── README.md
└── server.js
```

## Setup

### 1. Prerequisites
- Node.js installed
- Access to MongoDB Atlas or a local MongoDB server

### 2. Create the local environment file
Copy `config.env.example` to `config.env` and fill in your own values:

```env
DB=mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTER_ADDRESS>/<DATABASE_NAME>?retryWrites=true&w=majority
SECRET=<LONG_RANDOM_SECRET>
```

Notes:
- `config.env` is now ignored by git and should stay local only.
- Include an explicit database name in the connection string.
- URL-encode the password if it contains characters such as `@`, `:`, `/`, or `?`.

### 3. Install dependencies
```bash
npm install
```

### 4. Seed sample data
```bash
npm run seed
```

This clears the database and inserts:
- sample players with hashed passwords
- sample games
- sample scores linked by `playerId` and `gameId`
- sample announcements with `authorId` and `authorName`
- sample player reviews with `reviewerId`, `revieweeId`, and snapshot names
- sample game comments linked by `gameId`

### 5. Migration commands
Run these only if you already have older project data created before the final reference-based cleanup:

```bash
npm run migrate:announcement-authors
npm run migrate:game-comment-games
npm run migrate:player-review-players
```

Optional combined command:

```bash
npm run migrate:all
```

Use migrations when:
- your database still contains legacy announcement `postedBy` data
- your game comments were created before `gameId` became the source of truth
- your player reviews were created before `reviewerId` / `revieweeId` were introduced

If you are starting from a fresh seeded database, you do not need to run the migrations.

### 6. Start the application
```bash
npm start
```

Optional:
```bash
npm run nodemon
```

### 7. Open the app
Visit:

```text
http://localhost:8000/index.html
```

## Sample Accounts

### Admin
- Username: `admin`
- Password: `admin123`

### Players
- `alice` / `alice123`
- `bob` / `bob12345`
- `charlie` / `charlie1`
- `diana` / `diana123`

## Final Data Model Notes
- `Score` stores `playerId` and `gameId` references and drives the leaderboard directly.
- `Announcement` stores `authorId` plus `authorName` snapshot data.
- `PlayerReview` stores `reviewerId`, `revieweeId`, `reviewerName`, and `revieweeName`.
- `GameComment` stores `gameId` as the game relationship source of truth.
- Snapshot names are kept where historical display should remain readable after renames or deletions.

## Manual Verification Checklist
- `http://localhost:8000/index.html` loads correctly.
- Registration creates a player with a hashed password.
- Login and logout work with session-based protection.
- Non-admin users cannot access admin-only player/game routes.
- Player CRUD works for admins.
- Game CRUD works for admins.
- Score CRUD works and the leaderboard updates immediately from score data.
- Announcement CRUD works for admins and pinned announcements render first.
- Game comments support create, edit, and delete with author/admin rules enforced.
- Player reviews support create, edit, and delete with one review per reviewer-reviewee pair.
- Validation failures re-render the relevant form with entered values preserved.
- Deleting a player or game with linked scores is blocked with a clear error.
- Renamed or deleted players/games still display stable historical labels where intended.

## Scripts
- `npm start`: start the Express server
- `npm run nodemon`: run the server with Nodemon
- `npm run seed`: reset and seed the database
- `npm run migrate:announcement-authors`: backfill announcement authorship references
- `npm run migrate:game-comment-games`: backfill game comment `gameId` references
- `npm run migrate:player-review-players`: backfill player review references
- `npm run migrate:all`: run all three migration scripts
- `npm test`: prints the manual-testing reminder because no automated test suite is configured

## MongoDB Troubleshooting
- `bad auth : authentication failed`
  Recheck the MongoDB username and password in `config.env`.
- `querySrv ECONNREFUSED`, `ENOTFOUND`, or `ECONNREFUSED`
  Check your network connection, DNS, VPN/firewall rules, and Atlas IP allowlist.
- Duplicate key errors while seeding
  Confirm the connection string points to the intended project database and that old indexes/data are not being reused unexpectedly.

## Technologies Used
- Node.js
- Express.js
- MongoDB with Mongoose
- EJS
- express-session
- bcrypt
- dotenv

## AI / LLM Disclosure
- AI assistance was used for lower-order support work such as code review, gap analysis against the project briefing, refactor planning, code-structure cleanup, and documentation drafting.
- The student team should still be able to explain the application flow, data model, route behavior, authentication logic, and implementation decisions during submission and presentation.
