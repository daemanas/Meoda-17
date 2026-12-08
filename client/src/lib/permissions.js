export const PERMISSIONS = {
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

const ALL = Object.values(PERMISSIONS);

export const ROLE_PERMISSIONS = {
  super_admin: ALL,
  admin: [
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
  game_manager: [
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
  support_manager: [
    PERMISSIONS.DASHBOARD_VIEW,
    PERMISSIONS.USERS_VIEW,
    PERMISSIONS.USERS_STATUS,
    PERMISSIONS.MESSAGES_VIEW,
    PERMISSIONS.NOTIFICATIONS_SEND,
    PERMISSIONS.LOGS_VIEW,
  ],
};

export function can(role, permission) {
  const perms = ROLE_PERMISSIONS[role] || [];
  return perms.includes(permission);
}

export const ROLE_LABELS = {
  super_admin: 'Super Admin',
  admin: 'Admin',
  game_manager: 'Game Manager',
  support_manager: 'Support Manager',
};
