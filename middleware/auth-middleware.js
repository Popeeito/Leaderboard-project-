// Shared route guards keep access-control rules in one place instead of repeating
// the same checks inside every protected controller.
function isAuthenticated(req, res, next) {
    // Unauthenticated users are sent to the login page before any controller runs.
    if (!req.session.user) {
        return res.redirect('/login');
    }

    next();
}

function isAdmin(req, res, next) {
    if (!req.session.user) {
        return res.redirect('/login');
    }

    // Admin-only areas redirect regular players back to the public leaderboard.
    if (req.session.user.role !== 'admin') {
        return res.redirect('/leaderboard');
    }

    next();
}

module.exports = {
    isAuthenticated,
    isAdmin
};
