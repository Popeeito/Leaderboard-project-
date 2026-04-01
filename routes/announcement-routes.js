// Announcement routes mix one public listing page with admin-only management actions.
const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement-controller');  
const { isAuthenticated, isAdmin } = require('../middleware/auth-middleware');    

// Anyone can read announcements, even without logging in.
router.get('/announcements', announcementController.getAllAnnouncements);

// Creation, editing, and deletion stay behind both authentication and role checks.
router.get('/announcements/add', isAuthenticated, isAdmin, announcementController.showAddAnnouncementForm);

router.post('/announcements/add', isAuthenticated, isAdmin, announcementController.createAnnouncement);

router.get('/announcements/edit/:id', isAuthenticated, isAdmin, announcementController.showEditAnnouncementForm);

router.post('/announcements/edit/:id', isAuthenticated, isAdmin, announcementController.updateAnnouncement);

router.post('/announcements/delete/:id', isAuthenticated, isAdmin, announcementController.deleteAnnouncement);

module.exports = router;
