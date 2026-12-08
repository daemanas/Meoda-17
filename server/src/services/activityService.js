const AdminActivityLog = require('../models/AdminActivityLog');

async function logAdminActivity(req, { action, targetType = null, targetId = null, details = {} }) {
  if (!req.admin) return null;
  try {
    return await AdminActivityLog.create({
      admin: req.admin._id,
      adminName: req.admin.name,
      adminRole: req.admin.role,
      action,
      targetType,
      targetId: targetId ? String(targetId) : null,
      details,
      ip: req.ip,
      userAgent: req.headers['user-agent'] || null,
    });
  } catch (error) {
    console.error('[activity] failed to record', error.message);
    return null;
  }
}

module.exports = { logAdminActivity };
