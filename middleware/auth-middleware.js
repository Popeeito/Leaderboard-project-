function isAuthenticated(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
}

function isAdmin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    if (req.session.user.role !== 'admin') {
        return res.redirect('/leaderboard');
    }

    next();
}

module.exports = {
    isAuthenticated,
    isAdmin
};
