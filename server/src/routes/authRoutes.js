import { Router } from 'express';
import bcrypt from 'bcryptjs';
import mongoose from 'mongoose';
import { User } from '../models/User.js';
import { requireAuth, signToken } from '../utils/auth.js';

const router = Router();

const getUserId = (user) => user.customId || user._id.toString();

const toPublicUser = (user) => {
  const safeUser = user.toObject ? user.toObject() : { ...user };
  const { password, ...publicUser } = safeUser;
  return {
    ...publicUser,
    id: getUserId(user),
  };
};

const buildUserLookup = (id) => {
  const conditions = [{ customId: id }];

  if (id && mongoose.Types.ObjectId.isValid(id)) {
    conditions.push({ _id: new mongoose.Types.ObjectId(id) });
  }

  return { $or: conditions };
};

const findUserByTokenId = async (id) => {
  if (!id) return null;
  return User.findOne(buildUserLookup(id));
};

router.post('/login', async (req, res) => {
  const { email, password } = req.body || {};

  if (!email || !password) {
    return res.status(400).json({ message: 'Email and password are required' });
  }

  const user = await User.findOne({ email: email.trim().toLowerCase() });

  if (!user) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(401).json({ message: 'Invalid email or password' });
  }

  const token = signToken({ id: getUserId(user), email: user.email, role: user.role });

  res.status(200).json({
    message: 'Login successful',
    token,
    user: toPublicUser(user),
  });
});

router.get('/me', requireAuth, async (req, res) => {
  const user = await findUserByTokenId(req.user.id);

  if (!user) {
    return res.status(404).json({ message: 'User not found' });
  }

  res.status(200).json({ user: toPublicUser(user) });
});

router.post('/signup', async (req, res) => {
  const { name, email, password, role = 'student', department = 'General' } = req.body || {};

  if (!name || !email || !password) {
    return res.status(400).json({ message: 'Name, email, and password are required' });
  }

  const normalizedEmail = email.trim().toLowerCase();
  const existingUser = await User.findOne({ email: normalizedEmail });

  if (existingUser) {
    return res.status(409).json({ message: 'A user with this email already exists' });
  }

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({
    customId: `${role}-${Date.now()}`,
    name,
    email: normalizedEmail,
    password: hashedPassword,
    role,
    department,
    status: 'active',
  });

  const token = signToken({ id: getUserId(newUser), email: newUser.email, role: newUser.role });

  res.status(201).json({
    message: 'Account created successfully',
    token,
    user: toPublicUser(newUser),
  });
});

router.put('/change-password', requireAuth, async (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  if (!currentPassword || !newPassword) {
    return res.status(400).json({ message: 'Current password and new password are required' });
  }

  const user = await findUserByTokenId(req.user.id);
  if (!user) return res.status(404).json({ message: 'User not found' });

  const isMatch = await bcrypt.compare(currentPassword, user.password);
  if (!isMatch) {
    return res.status(401).json({ message: 'Incorrect current password' });
  }

  user.password = await bcrypt.hash(newPassword, 10);
  await user.save();

  res.status(200).json({ message: 'Password updated successfully' });
});

router.post('/logout', requireAuth, (req, res) => {
  res.status(200).json({ message: 'Logged out successfully' });
});

export default router;
