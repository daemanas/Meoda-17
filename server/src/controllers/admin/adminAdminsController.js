const bcrypt = require('bcryptjs');
const Admin = require('../../models/Admin');
const ApiError = require('../../utils/ApiError');
const env = require('../../config/env');
const { logAdminActivity } = require('../../services/activityService');

const list = async (_req, res) => {
  const admins = await Admin.find({}).sort({ createdAt: -1 }).lean();
  return res.status(200).json({ success: true, message: 'OK', data: admins });
};

const create = async (req, res) => {
  const { name, email, password, role } = req.body;
  if (await Admin.exists({ email: email.toLowerCase() })) {
    throw ApiError.conflict('An admin with this email already exists');
  }
  const passwordHash = await bcrypt.hash(password, env.bcryptRounds);
  const admin = await Admin.create({
    name,
    email: email.toLowerCase(),
    passwordHash,
    role,
    createdBy: req.admin._id,
  });
  await logAdminActivity(req, {
    action: 'admin.create',
    targetType: 'Admin',
    targetId: admin.id,
    details: { email: admin.email, role: admin.role },
  });
  return res.status(201).json({ success: true, message: 'Admin created', data: admin.toJSON() });
};

async function activeSuperAdmins(excludeId = null) {
  const filter = { role: 'super_admin', isActive: true };
  if (excludeId) filter._id = { $ne: excludeId };
  return Admin.countDocuments(filter);
}

const update = async (req, res) => {
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound('Admin not found');

  const { name, role, isActive, password } = req.body;

  if (String(admin._id) === String(req.admin._id) && isActive === false) {
    throw ApiError.badRequest('You cannot deactivate your own account');
  }
  if (admin.role === 'super_admin' && (role && role !== 'super_admin')) {
    if ((await activeSuperAdmins(admin._id)) === 0) {
      throw ApiError.badRequest('At least one active super admin must remain');
    }
  }
  if (admin.role === 'super_admin' && isActive === false) {
    if ((await activeSuperAdmins(admin._id)) === 0) {
      throw ApiError.badRequest('At least one active super admin must remain');
    }
  }

  if (name) admin.name = name;
  if (role) admin.role = role;
  if (isActive !== undefined) admin.isActive = Boolean(isActive);
  if (password) admin.passwordHash = await bcrypt.hash(password, env.bcryptRounds);

  await admin.save();
  await logAdminActivity(req, {
    action: 'admin.update',
    targetType: 'Admin',
    targetId: admin.id,
    details: { role: admin.role, isActive: admin.isActive },
  });
  return res.status(200).json({ success: true, message: 'Admin updated', data: admin.toJSON() });
};

const remove = async (req, res) => {
  if (String(req.params.id) === String(req.admin._id)) {
    throw ApiError.badRequest('You cannot delete your own account');
  }
  const admin = await Admin.findById(req.params.id);
  if (!admin) throw ApiError.notFound('Admin not found');
  if (admin.role === 'super_admin' && (await activeSuperAdmins(admin._id)) === 0) {
    throw ApiError.badRequest('At least one active super admin must remain');
  }
  await Admin.deleteOne({ _id: admin._id });
  await logAdminActivity(req, {
    action: 'admin.delete',
    targetType: 'Admin',
    targetId: admin.id,
    details: { email: admin.email },
  });
  return res.status(200).json({ success: true, message: 'Admin deleted', data: null });
};

module.exports = { list, create, update, remove };
