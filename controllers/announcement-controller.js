// Announcement controller. Public users can read announcements, while admins
// manage the records and their display order.
const Announcement = require('../models/announcement-model');

const VALID_CATEGORIES = ['update', 'event', 'maintenance'];

// These helpers keep checkbox/category state intact after failed form submissions.
function buildAnnouncementFormViewModel(overrides = {}) {
    return {
        announcement: null,
        error: null,
        formData: {
            title: '',
            content: '',
            category: 'update',
            isPinned: false
        },
        ...overrides
    };
}

// Rebuild the form state from either submitted values or an existing announcement.
function buildAnnouncementFormData(source = {}, fallbackAnnouncement = null) {
    return {
        title: source.title ?? fallbackAnnouncement?.title ?? '',
        content: source.content ?? fallbackAnnouncement?.content ?? '',
        category: source.category ?? fallbackAnnouncement?.category ?? 'update',
        isPinned: source.isPinned === 'on' || source.isPinned === true || (source.isPinned === undefined && Boolean(fallbackAnnouncement?.isPinned))
    };
}

// Normalize raw request data before validation or persistence.
function buildAnnouncementPayload(body) {
    return {
        title: (body.title || '').trim(),
        content: (body.content || '').trim(),
        category: body.category || 'update',
        isPinned: body.isPinned === 'on'
    };
}

// Snapshot names let announcements stay readable even if the original admin account changes.
function resolveAnnouncementAuthor(announcement) {
    return announcement.authorName || announcement.authorId?.username || 'Unknown Admin';
}

// Public listing is sorted so pinned announcements appear first.
async function getAnnouncementList() {
    const announcements = await Announcement.find()
        .populate('authorId', 'username')
        .sort({ isPinned: -1, createdAt: -1 })
        .lean();

    return announcements.map((announcement) => ({
        ...announcement,
        displayAuthor: resolveAnnouncementAuthor(announcement)
    }));
}

// Shared renderer keeps the page shape consistent for both guests and logged-in users.
async function renderAnnouncementsPage(res, user, overrides = {}) {
    try {
        const announcements = overrides.announcements || await getAnnouncementList();
        return res.render('announcements', {
            announcements,
            user,
            error: null,
            ...overrides
        });
    } catch (error) {
        return res.render('announcements', {
            announcements: [],
            user,
            error: overrides.error || 'Failed to retrieve announcements: ' + error.message
        });
    }
}

async function getAllAnnouncements(req, res) {
    return renderAnnouncementsPage(res, req.session.user || null);
}

function showAddAnnouncementForm(req, res) {
    res.render('add-announcement', buildAnnouncementFormViewModel());
}

// Creation records both the author's id and username snapshot.
async function createAnnouncement(req, res) {
    try {
        const payload = buildAnnouncementPayload(req.body);
        const formData = buildAnnouncementFormData(payload);

        if (!payload.title || !payload.content) {
            return res.render('add-announcement', buildAnnouncementFormViewModel({
                error: 'Title and content are required.',
                formData
            }));
        }

        if (!VALID_CATEGORIES.includes(payload.category)) {
            return res.render('add-announcement', buildAnnouncementFormViewModel({
                error: 'Please select a valid category.',
                formData
            }));
        }

        await Announcement.create({
            title: payload.title,
            content: payload.content,
            authorId: req.session.user.id,
            authorName: req.session.user.username,
            category: payload.category,
            isPinned: payload.isPinned
        });

        res.redirect('/announcements');
    } catch (error) {
        res.render('add-announcement', buildAnnouncementFormViewModel({
            error: 'Failed to create announcement: ' + error.message,
            formData: buildAnnouncementFormData(buildAnnouncementPayload(req.body))
        }));
    }
}

// Editing starts from the stored announcement so the admin can see the current values.
async function showEditAnnouncementForm(req, res) {
    try {
        const announcement = await Announcement.findOne({ _id: req.params.id });  
        if (!announcement) {
            return res.render('edit-announcement', buildAnnouncementFormViewModel({
                announcement: null,
                error: 'Announcement not found.'
            }));
        }

        res.render('edit-announcement', buildAnnouncementFormViewModel({
            announcement,
            formData: buildAnnouncementFormData({}, announcement)
        }));
    } catch (error) {
        res.render('edit-announcement', buildAnnouncementFormViewModel({
            announcement: null,
            error: 'Failed to load announcement: ' + error.message
        }));
    }
}

// Updates intentionally leave the original author snapshot unchanged.
async function updateAnnouncement(req, res) {
    try {
        const announcement = await Announcement.findOne({ _id: req.params.id });
        const payload = buildAnnouncementPayload(req.body);
        const formData = buildAnnouncementFormData(payload, announcement);

        if (!announcement) {
            return res.render('edit-announcement', buildAnnouncementFormViewModel({
                announcement: null,
                error: 'Announcement not found.'
            }));
        }

        if (!payload.title || !payload.content) {
            return res.render('edit-announcement', buildAnnouncementFormViewModel({
                announcement,
                error: 'Title and content are required.',
                formData
            }));
        }

        if (!VALID_CATEGORIES.includes(payload.category)) {
            return res.render('edit-announcement', buildAnnouncementFormViewModel({
                announcement,
                error: 'Please select a valid category.',
                formData
            }));
        }

        await Announcement.updateOne(
            { _id: req.params.id },
            {
                title: payload.title,
                content: payload.content,
                category: payload.category,
                isPinned: payload.isPinned
            }
        );

        res.redirect('/announcements');
    } catch (error) {
        res.render('edit-announcement', buildAnnouncementFormViewModel({
            announcement: { _id: req.params.id },
            error: 'Failed to update announcement: ' + error.message,
            formData: buildAnnouncementFormData(buildAnnouncementPayload(req.body))
        }));
    }
}

// Deletion falls back to the list page so admins stay in the announcement workflow.
async function deleteAnnouncement(req, res) {
    try {
        const result = await Announcement.deleteOne({ _id: req.params.id });

        if (result.deletedCount === 0) {
            return renderAnnouncementsPage(res, req.session.user || null, {
                error: 'Announcement not found.'
            });
        }

        res.redirect('/announcements');
    } catch (error) {
        return renderAnnouncementsPage(res, req.session.user || null, {
            error: 'Failed to delete announcement: ' + error.message
        });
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
