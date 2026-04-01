const Announcement = require('../models/announcement-model');

// GET - Show all announcements
async function getAllAnnouncements(req, res) {
    try {
        const announcements = await Announcement.find().sort({ isPinned: -1, createdAt: -1 }); 
        res.render('announcements', { announcements: announcements, user: req.session.user || null, error: null });
    } catch (error) {
        res.render('announcements', { announcements: [],user: req.session.user || null, error: 'Failed to retrieve announcements: ' + error.message });
    }
}

// GET - Show add announcement form
function showAddAnnouncementForm(req, res) {
    res.render('add-announcement', { error: null });     
}

// POST - Create a new announcement
async function createAnnouncement(req, res) {
    try {
        const { title, content, category, isPinned } = req.body;

        if (!title || !content) {               
            return res.render('add-announcement', { error: 'Title and content are required.' });
        }

        await Announcement.create({
            title: title,
            content: content,
            postedBy: req.session.user.username,      
            category: category,
            isPinned: isPinned === 'on'      
        });

        res.redirect('/announcements');
    } catch (error) {
        res.render('add-announcement', { error: 'Failed to create announcement: ' + error.message });
    }
}

// GET - Show edit announcement form
async function showEditAnnouncementForm(req, res) {
    try {
        const id = req.query.id;
        const announcement = await Announcement.findOne({ _id: id });
        if (!announcement) {
            return res.render('edit-announcement', { announcement: null, error: 'Announcement not found.' });
        }
        res.render('edit-announcement', { announcement: announcement, error: null });
    } catch (error) {
        res.render('edit-announcement', { announcement: null, error: 'Failed to load announcement: ' + error.message });
    }
}

// POST - Update an announcement
async function updateAnnouncement(req, res) {
    try {
        const { id, title, content, category, isPinned } = req.body;

        if (!title || !content) {
            const announcement = await Announcement.findOne({ _id: id });
            return res.render('edit-announcement', { announcement: announcement, error: 'Title and content are required.' });
        }

        await Announcement.updateOne(
            { _id: id },
            { title: title, content: content, category: category, isPinned: isPinned === 'on' }
        );

        res.redirect('/announcements');
    } catch (error) {
        res.redirect('/announcements');
    }
}

// POST - Delete an announcement
async function deleteAnnouncement(req, res) {
    try {
        await Announcement.deleteOne({ _id: req.body.id });
        res.redirect('/announcements');
    } catch (error) {
        res.redirect('/announcements');
    }
}


module.exports = {
    getAllAnnouncements,
    showAddAnnouncementForm,
    createAnnouncement,
    showEditAnnouncementForm,
    updateAnnouncement,
    deleteAnnouncement
};