import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, optionalAuth } from '../middleware/auth';
import { lostItemSchema, updateLostItemSchema } from '../utils/validation';

const router = Router();

router.get('/', async (req: Request, res: Response, next) => {
  try {
    const category = typeof req.query.category === 'string' ? req.query.category.trim() : '';
    const location = typeof req.query.location === 'string' ? req.query.location.trim() : '';
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim() : '';
    const page = Math.max(1, Number(req.query.page) || 1);
    const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 12));

    const where: Record<string, unknown> = {};
    if (category && category !== 'ALL') {
      where.category = category;
    }
    if (status && status !== 'ALL') {
      where.status = status;
    }
    if (location) {
      where.location = { contains: location };
    }
    if (search) {
      where.OR = [
        { title: { contains: search } },
        { description: { contains: search } },
        { location: { contains: search } },
        { category: { contains: search } },
      ];
    }

    const [items, total] = await Promise.all([
      prisma.lostItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: { id: true, username: true },
          },
        },
      }),
      prisma.lostItem.count({ where }),
    ]);

    res.json({
      success: true,
      data: {
        items,
        total,
        page,
        limit,
        totalPages: Math.max(1, Math.ceil(total / limit)),
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/mine', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const items = await prisma.lostItem.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const item = await prisma.lostItem.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, username: true, email: true },
        },
      },
    });

    if (!item) {
      res.status(404).json({ success: false, message: 'Lost item report not found.' });
      return;
    }

    // Suggest potential matching found items in the same category
    const potentialMatches = await prisma.foundItem.findMany({
      where: {
        category: item.category,
        status: 'OPEN',
      },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        title: true,
        category: true,
        location: true,
        foundDate: true,
        imageUrl: true,
        status: true,
      },
    });

    res.json({
      success: true,
      data: {
        ...item,
        potentialMatches,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = lostItemSchema.parse(req.body);
    const created = await prisma.lostItem.create({
      data: {
        userId: req.user!.id,
        category: data.category,
        title: data.title,
        description: data.description,
        lostDate: data.lostDate ? new Date(data.lostDate) : null,
        location: data.location || null,
        contactPhone: data.contactPhone || null,
        contactEmail: data.contactEmail || null,
        imageUrl: data.imageUrl || null,
        status: 'LOST',
      },
      include: {
        user: { select: { id: true, username: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Lost item report published.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.lostItem.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Lost item report not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'You are not allowed to update this report.' });
      return;
    }

    const data = updateLostItemSchema.parse(req.body);
    const updated = await prisma.lostItem.update({
      where: { id },
      data: {
        category: data.category ?? existing.category,
        title: data.title ?? existing.title,
        description: data.description ?? existing.description,
        lostDate:
          data.lostDate !== undefined
            ? data.lostDate
              ? new Date(data.lostDate)
              : null
            : existing.lostDate,
        location: data.location !== undefined ? data.location || null : existing.location,
        contactPhone:
          data.contactPhone !== undefined ? data.contactPhone || null : existing.contactPhone,
        contactEmail:
          data.contactEmail !== undefined ? data.contactEmail || null : existing.contactEmail,
        imageUrl: data.imageUrl !== undefined ? data.imageUrl || null : existing.imageUrl,
        status: data.status ?? existing.status,
      },
    });

    res.json({
      success: true,
      message: 'Lost item report updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.lostItem.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Lost item report not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'You are not allowed to delete this report.' });
      return;
    }

    await prisma.lostItem.delete({ where: { id } });
    res.json({ success: true, message: 'Lost item report deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
