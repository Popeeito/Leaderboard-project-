# Game Scoreboard / Leaderboard

A web application for tracking game scores and displaying a top 10 leaderboard. Built with Node.js, Express.js, and MongoDB.

## Features
- CRUD operations for players and scores
- CRUD operations for games
- Top 10 leaderboard sorted by highest scores
- Basic authentication (login/register) and authorization (admin/player roles)
- Data validation and error handling
- Simple HTML front-end using EJS template engine

## Project Structure
.
├── README.md
├── config.env
├── controllers
│   ├── announcement-controller.js
│   ├── auth-controller.js
│   ├── game-comment-controller.js
│   ├── game-controller.js
│   ├── leaderboard-controller.js
│   ├── player-controller.js
│   ├── review-controller.js
│   └── score-controller.js
├── data
│   └── seed.js
├── models
│   ├── announcement-model.js
│   ├── game-comment-model.js
│   ├── game-model.js
│   ├── leaderboard-entry-model.js
│   ├── player-model.js
│   ├── player-review-model.js
│   └── score-model.js
├── package-lock.json
├── package.json
├── public
│   └── index.html
├── routes
│   ├── announcement-routes.js
│   ├── auth-routes.js
│   ├── game-comment-routes.js
│   ├── game-routes.js
│   ├── leaderboard-routes.js
│   ├── player-routes.js
│   ├── review-routes.js
│   └── score-routes.js
├── server.js
├── utils
│   └── database.js
└── views
    ├── account.ejs
    ├── add-announcement.ejs
    ├── add-game.ejs
    ├── add-leaderboard.ejs
    ├── add-player.ejs
    ├── add-score.ejs
    ├── announcements.ejs
    ├── edit-account.ejs
    ├── edit-announcement.ejs
    ├── edit-game-comment.ejs
    ├── edit-game.ejs
    ├── edit-leaderboard.ejs
    ├── edit-player.ejs
    ├── edit-review.ejs
    ├── edit-score.ejs
    ├── game-comments.ejs
    ├── games.ejs
    ├── leaderboard-manage.ejs
    ├── leaderboard.ejs
    ├── login.ejs
    ├── players.ejs
    ├── register.ejs
    ├── scores.ejs
    └── view-account.ejs

## How to Set Up

### Step 1: Prerequisites
- Node.js installed on your computer
- A MongoDB Atlas account (or local MongoDB)

### Step 2: Configure MongoDB Connection
1. Open the `config.env` file in the root of the project.
2. Replace the placeholder values with your MongoDB Atlas credentials, and include an explicit database name so the app does not fall back to MongoDB's default `test` database:
   ```
   DB=mongodb+srv://<USERNAME>:<PASSWORD>@<CLUSTERADDRESS>/game-scoreboard?retryWrites=true&w=majority
   ```
   - Replace `<USERNAME>` with your MongoDB username
   - Replace `<PASSWORD>` with your MongoDB password
   - Replace `<CLUSTERADDRESS>` with your cluster address (e.g., `cluster0.abc123.mongodb.net`)
   - Replace `game-scoreboard` with your preferred app database name if needed, but do not omit the database segment
   - If your password contains special characters such as `@`, `:`, `/`, or `?`, URL-encode the password before placing it in the connection string

### Step 3: Install Dependencies
Open terminal, navigate to the `game-scoreboard` folder and run:
```
npm install
```

### Step 4: Seed the Database (Optional but Recommended)
To populate the database with sample data, run:
```
node data/seed.js
```
This will create sample players and scores in the database named in `config.env`.
It also creates sample games for the score forms: `Space Invaders`, `Pac-Man`, and `Tetris`.

### Step 5: Run the Application
Start the server:
```
node server.js
```
Or if you have nodemon installed:
```
nodemon server.js
```

### Step 6: Access the Application
Open a web browser and navigate to:
```
http://localhost:8000/index.html
```

## MongoDB Troubleshooting

- `bad auth : authentication failed`
  - Verify the MongoDB Atlas database username and password in `config.env`
  - Confirm that the database user still exists in Atlas and has access to the cluster
  - If you recently reset the Atlas password, update `config.env` with the new one
- `querySrv ECONNREFUSED` or `ENOTFOUND`
  - Check your internet connection, VPN/firewall settings, and DNS
  - Confirm your current IP address is allowed in Atlas Network Access
- `E11000 duplicate key error ... index: isbn_1 dup key: { isbn: null }` while seeding
  - Your app is likely pointed at an old collection in MongoDB's default `test` database
  - Update `config.env` to use a dedicated database name such as `game-scoreboard`
  - `deleteMany({})` removes documents but does not remove old indexes, so stale indexes from unrelated projects can still break `insertMany()`
  - If you intentionally want to keep using `test`, remove the stale `isbn_1` index from `test.players` before rerunning the seed script

## Username / Password Details

### Admin Account
- Username: `admin`
- Password: `admin123`

### Sample Player Accounts
- Username: `alice` | Password: `alice123`
- Username: `bob` | Password: `bob12345`
- Username: `charlie` | Password: `charlie1`
- Username: `diana` | Password: `diana123`

(These accounts are available after running `node data/seed.js`)

### Sample Games
- `Space Invaders`
- `Pac-Man`
- `Tetris`

## How to Use

1. Visit `http://localhost:8000/index.html` to see the home page.
2. Click "View Leaderboard" to see the top 10 scores sorted by highest score.
3. Click "Register" to create a new player account, or "Login" with an existing account.
4. Once logged in, you can add, edit, and delete scores.
5. Login as `admin` (password: `admin123`) to manage players and games (add, edit, delete).

## Technologies Used
- Node.js
- Express.js
- MongoDB with Mongoose
- EJS (Embedded JavaScript) template engine
- dotenv for environment variables
- bcrypt for password hashing

## Work Distribution
- Game CRUD = Wei Yuheng
- Score CRUD = How Wah Jun Brendan
- Player CRUD = Muhammad Aasim
- Announcements CRUD = Wong Kang Wei Jasper
- Player Review CRUD = Matthew Lum Yung Liang
- Game Comments CRUD = Tan Guan Wei

## AI/LLM Usage
Only for lower order thinking tasks such as:
- Explaining coding errors and debugging hints
- Starter code and code snippets
- Generating mock data