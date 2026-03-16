const fs = require('fs/promises');

const Player = require('./../models/leaderboard-models');

// PUBLIC DISPLAY
exports.showLeaderboard = async (req,res) => {
    try {
        const playerList = await Player.retrieveAll();
        let sortedPlayers = playerList.sort((a,b) => b.score - a.score); // Sort players by descending score
        let top10 = sortedPlayers.slice(0,10);
        res.render('leaderboard-display',{top10});
    } catch (error) {
        console.log(error);
        res.redirect("/leaderboard");
    }
}

// ADMIN AUTHENTICATION
const allowedUsers = {"noDemons":"noDemons2025"};

exports.checkAuthentication = (req,res) => {
    const username = req.body.name;
    const password = req.body.password;
    if (password === allowedUsers[username]) {
        let msg = null;
        res.render("admin", [msg]);
    } else {
        let msg = 'Either Username or Password is Wrong';
        res.render("admin-authentication",[msg]);
    }
}

exports.showAuthenticationForm = (req,res) => {
    let msg = '';
    res.rendder('/admin-authentication',[msg]);
}

// ADDING PLAYER
exports.showAddForm = async (req,res) => {
    let result = '';
    let msg = '';
    res.render('add-player',{result,msg});
}

exports.addPlayer = async (req,res) => {
    const name = req.body.name;
    const isbn = req.body.isbn;
    const score = req.body.score;

    let newPlayer = {
        name:name,
        isbn:isbn,
        score:score
    }
    try {
        let msg = 'Player has been added successfully';
        let result = await Player.addPlayer(newPlayer);
        console.log(result);
        res.render("add-player", {result:result || null, msg});
    } catch (error) {
        console.log(error);
        let result = 'fail';
        let msg = 'Error adding Player';
        res.render("add-player", {result, msg});
    }
}
