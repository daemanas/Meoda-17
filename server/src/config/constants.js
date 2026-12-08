const ROLES = {
  SUPER_ADMIN: 'super_admin',
  ADMIN: 'admin',
  GAME_MANAGER: 'game_manager',
  SUPPORT_MANAGER: 'support_manager',
};

const ADMIN_ROLES = Object.values(ROLES);

const PERMISSIONS = {
  DASHBOARD_VIEW: 'dashboard:view',
  USERS_VIEW: 'users:view',
  USERS_EDIT: 'users:edit',
  USERS_STATUS: 'users:status',
  GAMES_VIEW: 'games:view',
  GAMES_EDIT: 'games:edit',
  GAMES_DELETE: 'games:delete',
  GAMES_PUBLISH: 'games:publish',
  CATEGORIES_EDIT: 'categories:edit',
  CMS_VIEW: 'cms:view',
  CMS_EDIT: 'cms:edit',
  MEDIA_UPLOAD: 'media:upload',
  NOTIFICATIONS_SEND: 'notifications:send',
  MESSAGES_VIEW: 'messages:view',
  ADMINS_MANAGE: 'admins:manage',
  LOGS_VIEW: 'logs:view',
};

const ROLE_PERMISSIONS = {
  [ROLES.SUPER_ADMIN]: ['*'],
  [ROLES.ADMIN]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_EDIT,
    PERMISSIONS.USERS_STATUS,
    PERMISSIONS.GAMES_VIEW,
    PERMISSIONS.GAMES_EDIT,
    PERMISSIONS.GAMES_DELETE,
    PERMISSIONS.GAMES_PUBLISH,
    PERMISSIONS.CATEGORIES_EDIT,
    PERMISSIONS.CMS_VIEW,
    PERMISSIONS.CMS_EDIT,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.LOGS_VIEW,
  ],
  [ROLES.GAME_MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.GAMES_VIEW,
    PERMISSIONS.GAMES_EDIT,
    PERMISSIONS.GAMES_PUBLISH,
    PERMISSIONS.CATEGORIES_EDIT,
    PERMISSIONS.CMS_VIEW,
    PERMISSIONS.MEDIA_UPLOAD,
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.LOGS_VIEW,
  ],
  [ROLES.SUPPORT_MANAGER]: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_STATUS,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.LOGS_VIEW,
  ],
};

const can = (role, permission) => {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes('*') || perms.includes(permission);
};

const USER_STATUSES = ['active', 'inactive', 'suspended', 'banned'];
const GAME_ORIENTATIONS = ['portrait', 'landscape', 'both'];
const GAME_STATUSES = ['draft', 'published'];
const NOTIFICATION_TYPES = ['system', 'game', 'friend', 'achievement', 'announcement', 'account'];

module.exports = {
  ROLES,
  ADMIN_ROLES,
  PERMISSIONS,
  ROLE_PERMISSIONS,
  can,
  USER_STATUSES,
  GAME_ORIENTATIONS,
  GAME_STATUSES,
  NOTIFICATION_TYPES,
};
