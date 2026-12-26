import { Router, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, signToken } from '../middleware/auth';
import {
  changePasswordSchema,
  loginSchema,
  registerSchema,
  updateProfileSchema,
} from '../utils/validation';

const router = Router();

router.post('/register', async (req, res: Response, next) => {
  try {
    const data = registerSchema.parse(req.body);

    const existingEmail = await prisma.user.findUnique({ where: { email: data.email.toLowerCase() } });
    if (existingEmail) {
      res.status(409).json({ success: false, message: 'An account with this email already exists.' });
      return;
    }

    const existingUsername = await prisma.user.findUnique({ where: { username: data.username } });
    if (existingUsername) {
      res.status(409).json({ success: false, message: 'This username is already taken.' });
      return;
    }

    const passwordHash = await bcrypt.hash(data.password, 10);
    const user = await prisma.user.create({
      data: {
        username: data.username,
        email: data.email.toLowerCase(),
        passwordHash,
        role: 'USER',
        isActive: true,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        phone: true,
        bio: true,
        createdAt: true,
      },
    });

    const token = signToken({ userId: user.id, role: user.role });
    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      data: { user, token },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/login', async (req, res: Response, next) => {
  try {
    const data = loginSchema.parse(req.body);
    const identifier = data.identifier.trim();

    const user = await prisma.user.findFirst({
      where: {
        OR: [{ email: identifier.toLowerCase() }, { username: identifier }],
      },
    });

    if (!user) {
      res.status(401).json({ success: false, message: 'Invalid username, email, or password.' });
      return;
    }

    if (!user.isActive) {
      res.status(403).json({
        success: false,
        message: 'Your account has been deactivated. Please contact an administrator.',
      });
      return;
    }

    const isMatch = await bcrypt.compare(data.password, user.passwordHash);
    if (!isMatch) {
      res.status(401).json({ success: false, message: 'Invalid username, email, or password.' });
      return;
    }

    const token = signToken({ userId: user.id, role: user.role });
    res.json({
      success: true,
      message: 'Logged in successfully.',
      data: {
        user: {
          id: user.id,
          username: user.username,
          email: user.email,
          role: user.role,
          isActive: user.isActive,
          phone: user.phone,
          bio: user.bio,
          createdAt: user.createdAt,
        },
        token,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/me', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        phone: true,
        bio: true,
        createdAt: true,
      },
    });

    res.json({ success: true, data: user });
  } catch (err) {
    next(err);
  }
});

router.patch('/profile', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = updateProfileSchema.parse(req.body);
    const userId = req.user!.id;

    const emailLower = data.email.toLowerCase();
    const conflict = await prisma.user.findFirst({
      where: {
        AND: [
          { id: { not: userId } },
          { OR: [{ email: emailLower }, { username: data.username }] },
        ],
      },
    });

    if (conflict) {
      const msg =
        conflict.email === emailLower
          ? 'Another account is already using this email address.'
          : 'Another account is already using this username.';
      res.status(409).json({ success: false, message: msg });
      return;
    }

    const updated = await prisma.user.update({
      where: { id: userId },
      data: {
        username: data.username,
        email: emailLower,
        phone: data.phone || null,
        bio: data.bio || null,
      },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        phone: true,
        bio: true,
        createdAt: true,
      },
    });

    res.json({
      success: true,
      message: 'Profile updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/change-password',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const data = changePasswordSchema.parse(req.body);
      const user = await prisma.user.findUnique({ where: { id: req.user!.id } });

      if (!user) {
        res.status(404).json({ success: false, message: 'User not found.' });
        return;
      }

      const validCurrent = await bcrypt.compare(data.currentPassword, user.passwordHash);
      if (!validCurrent) {
        res.status(400).json({ success: false, message: 'Current password is incorrect.' });
        return;
      }

      const newHash = await bcrypt.hash(data.newPassword, 10);
      await prisma.user.update({
        where: { id: user.id },
        data: { passwordHash: newHash },
      });

      res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
