const express = require('express');
const router = express.Router();
const announcementController = require('../controllers/announcement-controller');  
const { isAuthenticated, isAdmin } = require('../middleware/auth-middleware');    

// Public route - anyone can view
router.get('/announcements', announcementController.getAllAnnouncements);

// Admin only routes because only admins can add announcements
router.get('/announcements/add', isAuthenticated, isAdmin, announcementController.showAddAnnouncementForm);

router.post('/announcements/add', isAuthenticated, isAdmin, announcementController.createAnnouncement);

router.get('/announcements/edit/:id', isAuthenticated, isAdmin, announcementController.showEditAnnouncementForm);

router.post('/announcements/edit/:id', isAuthenticated, isAdmin, announcementController.updateAnnouncement);

router.post('/announcements/delete/:id', isAuthenticated, isAdmin, announcementController.deleteAnnouncement);

module.exports = router;
