import { Router, Request, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, optionalAuth } from '../middleware/auth';
import { foundItemSchema, updateFoundItemSchema } from '../utils/validation';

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
      prisma.foundItem.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip: (page - 1) * limit,
        take: limit,
        include: {
          user: {
            select: { id: true, username: true },
          },
          _count: {
            select: { claims: true },
          },
        },
      }),
      prisma.foundItem.count({ where }),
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
    const items = await prisma.foundItem.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        claims: {
          orderBy: { createdAt: 'desc' },
          include: {
            claimant: {
              select: { id: true, username: true, email: true },
            },
          },
        },
      },
    });
    res.json({ success: true, data: items });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', optionalAuth, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const item = await prisma.foundItem.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, username: true },
        },
        _count: {
          select: { claims: true },
        },
      },
    });

    if (!item) {
      res.status(404).json({ success: false, message: 'Found item report not found.' });
      return;
    }

    const isOwnerOrAdmin =
      req.user && (req.user.id === item.userId || req.user.role === 'ADMIN');

    let claims: unknown[] = [];
    let myClaim: unknown = null;

    if (isOwnerOrAdmin) {
      claims = await prisma.claimRequest.findMany({
        where: { foundItemId: id },
        orderBy: { createdAt: 'desc' },
        include: {
          claimant: {
            select: { id: true, username: true, email: true },
          },
        },
      });
    } else if (req.user) {
      myClaim = await prisma.claimRequest.findFirst({
        where: {
          foundItemId: id,
          claimantId: req.user.id,
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    const potentialMatches = await prisma.lostItem.findMany({
      where: {
        category: item.category,
        status: 'LOST',
      },
      orderBy: { createdAt: 'desc' },
      take: 3,
      select: {
        id: true,
        title: true,
        category: true,
        location: true,
        lostDate: true,
        imageUrl: true,
        status: true,
      },
    });

    res.json({
      success: true,
      data: {
        ...item,
        claims,
        myClaim,
        potentialMatches,
      },
    });
  } catch (err) {
    next(err);
  }
});

router.post('/', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const data = foundItemSchema.parse(req.body);
    const created = await prisma.foundItem.create({
      data: {
        userId: req.user!.id,
        category: data.category,
        title: data.title,
        description: data.description,
        foundDate: new Date(data.foundDate),
        location: data.location,
        contactPhone: data.contactPhone || null,
        contactEmail: data.contactEmail || null,
        imageUrl: data.imageUrl || null,
        status: 'OPEN',
      },
      include: {
        user: { select: { id: true, username: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Found item report published.',
      data: created,
    });
  } catch (err) {
    next(err);
  }
});

router.patch('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.foundItem.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Found item report not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'You are not allowed to update this report.' });
      return;
    }

    const data = updateFoundItemSchema.parse(req.body);
    const updated = await prisma.foundItem.update({
      where: { id },
      data: {
        category: data.category ?? existing.category,
        title: data.title ?? existing.title,
        description: data.description ?? existing.description,
        foundDate: data.foundDate ? new Date(data.foundDate) : existing.foundDate,
        location: data.location ?? existing.location,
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
      message: 'Found item report updated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const existing = await prisma.foundItem.findUnique({ where: { id } });

    if (!existing) {
      res.status(404).json({ success: false, message: 'Found item report not found.' });
      return;
    }

    if (existing.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
      res.status(403).json({ success: false, message: 'You are not allowed to delete this report.' });
      return;
    }

    await prisma.foundItem.delete({ where: { id } });
    res.json({ success: true, message: 'Found item report deleted.' });
  } catch (err) {
    next(err);
  }
});

export default router;
