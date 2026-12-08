const express = require('express');
const { PERMISSIONS } = require('../../config/constants');
const { requireAdmin, requirePermission } = require('../../middleware/auth');
const { authLimiter } = require('../../middleware/rateLimit');
const { singleImage } = require('../../middleware/upload');
const validate = require('../../middleware/validate');
const adminValidators = require('../../validators/adminValidators');
const asyncController = require('../../utils/asyncController');

const authController = asyncController(require('../../controllers/admin/adminAuthController'));
const dashboardController = asyncController(require('../../controllers/admin/adminDashboardController'));
const usersController = asyncController(require('../../controllers/admin/adminUsersController'));
const gamesController = asyncController(require('../../controllers/admin/adminGamesController'));
const categoriesController = asyncController(require('../../controllers/admin/adminCategoriesController'));
const cmsController = asyncController(require('../../controllers/admin/adminCmsController'));
const notificationsController = asyncController(require('../../controllers/admin/adminNotificationsController'));
const adminsController = asyncController(require('../../controllers/admin/adminAdminsController'));
const logsController = asyncController(require('../../controllers/admin/adminLogsController'));

const router = express.Router();

// --- Auth (no admin token required for login) ---
router.post('/auth/login', authLimiter, adminValidators.adminLogin, validate, authController.login);
router.get('/auth/me', requireAdmin, authController.me);
router.post('/auth/logout', requireAdmin, authController.logout);

// Everything below requires an authenticated, active admin.
router.use(requireAdmin);

// --- Dashboard ---
router.get('/dashboard', requirePermission(PERMISSIONS.DASHBOARD_VIEW), dashboardController.dashboard);

// --- Users ---
router.get('/users', requirePermission(PERMISSIONS.USERS_VIEW), usersController.list);
router.get('/users/:id', requirePermission(PERMISSIONS.USERS_VIEW), usersController.getOne);
router.get('/users/:id/history', requirePermission(PERMISSIONS.USERS_VIEW), usersController.history);
router.patch('/users/:id', requirePermission(PERMISSIONS.USERS_EDIT), adminValidators.updateUser, validate, usersController.update);
router.patch('/users/:id/status', requirePermission(PERMISSIONS.USERS_STATUS), usersController.setStatus);

// --- Games ---
router.get('/games', requirePermission(PERMISSIONS.GAMES_VIEW), gamesController.list);
router.patch('/games/reorder', requirePermission(PERMISSIONS.GAMES_EDIT), gamesController.reorder);
router.get('/games/:id', requirePermission(PERMISSIONS.GAMES_VIEW), gamesController.getOne);
router.post('/games', requirePermission(PERMISSIONS.GAMES_EDIT), adminValidators.createGame, validate, gamesController.create);
router.patch('/games/:id', requirePermission(PERMISSIONS.GAMES_EDIT), adminValidators.updateGame, validate, gamesController.update);
router.delete('/games/:id', requirePermission(PERMISSIONS.GAMES_DELETE), gamesController.remove);
router.patch('/games/:id/publish', requirePermission(PERMISSIONS.GAMES_PUBLISH), gamesController.setPublish);
router.patch('/games/:id/visibility', requirePermission(PERMISSIONS.GAMES_EDIT), gamesController.setVisibility);
router.post('/games/:id/thumbnail', requirePermission(PERMISSIONS.MEDIA_UPLOAD), singleImage('image'), gamesController.uploadThumbnail);
router.post('/games/:id/icon', requirePermission(PERMISSIONS.MEDIA_UPLOAD), singleImage('image'), gamesController.uploadIcon);

// --- Categories ---
router.get('/categories', requirePermission(PERMISSIONS.GAMES_VIEW), categoriesController.list);
router.post('/categories', requirePermission(PERMISSIONS.CATEGORIES_EDIT), adminValidators.createCategory, validate, categoriesController.create);
router.patch('/categories/:id', requirePermission(PERMISSIONS.CATEGORIES_EDIT), categoriesController.update);
router.delete('/categories/:id', requirePermission(PERMISSIONS.CATEGORIES_EDIT), categoriesController.remove);

// --- CMS / Website settings ---
router.get('/cms/settings', requirePermission(PERMISSIONS.CMS_VIEW), cmsController.getSettings);
router.patch('/cms/settings', requirePermission(PERMISSIONS.CMS_EDIT), cmsController.updateSettings);
router.post('/cms/upload', requirePermission(PERMISSIONS.MEDIA_UPLOAD), singleImage('image'), cmsController.uploadAsset);
router.post('/cms/logo', requirePermission(PERMISSIONS.MEDIA_UPLOAD), singleImage('image'), cmsController.uploadLogo);
router.post('/cms/favicon', requirePermission(PERMISSIONS.MEDIA_UPLOAD), singleImage('image'), cmsController.uploadFavicon);

router.get('/cms/banners', requirePermission(PERMISSIONS.CMS_VIEW), cmsController.listBanners);
router.post('/cms/banners', requirePermission(PERMISSIONS.CMS_EDIT), adminValidators.createBanner, validate, cmsController.createBanner);
router.patch('/cms/banners/:id', requirePermission(PERMISSIONS.CMS_EDIT), cmsController.updateBanner);
router.delete('/cms/banners/:id', requirePermission(PERMISSIONS.CMS_EDIT), cmsController.deleteBanner);

// --- Notifications & contact messages ---
router.get('/notifications', requirePermission(PERMISSIONS.NOTIFICATIONS_SEND), notificationsController.list);
router.post('/notifications', requirePermission(PERMISSIONS.NOTIFICATIONS_SEND), adminValidators.sendNotification, validate, notificationsController.send);
router.get('/messages', requirePermission(PERMISSIONS.MESSAGES_VIEW), notificationsController.listMessages);
router.patch('/messages/:id', requirePermission(PERMISSIONS.MESSAGES_VIEW), notificationsController.updateMessage);
router.delete('/messages/:id', requirePermission(PERMISSIONS.MESSAGES_VIEW), notificationsController.deleteMessage);

// --- Admin accounts ---
router.get('/admins', requirePermission(PERMISSIONS.ADMINS_MANAGE), adminsController.list);
router.post('/admins', requirePermission(PERMISSIONS.ADMINS_MANAGE), adminValidators.createAdmin, validate, adminsController.create);
router.patch('/admins/:id', requirePermission(PERMISSIONS.ADMINS_MANAGE), adminValidators.updateAdmin, validate, adminsController.update);
router.delete('/admins/:id', requirePermission(PERMISSIONS.ADMINS_MANAGE), adminsController.remove);

// --- Activity logs ---
router.get('/logs', requirePermission(PERMISSIONS.LOGS_VIEW), logsController.list);

module.exports = router;
