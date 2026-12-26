import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest, requireAdmin } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

router.use(authenticate, requireAdmin);

router.get('/metrics', async (_req: AuthenticatedRequest, res: Response, next) => {
  try {
    const [
      totalUsers,
      activeUsers,
      totalLostItems,
      markedFoundLostItems,
      totalFoundItems,
      approvedFoundItems,
      rejectedFoundItems,
      totalClaims,
      pendingClaims,
      approvedClaims,
      rejectedClaims,
      lostByCategory,
      foundByCategory,
      recentLost,
      recentFound,
    ] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { isActive: true } }),
      prisma.lostItem.count(),
      prisma.lostItem.count({ where: { status: 'FOUND' } }),
      prisma.foundItem.count(),
      prisma.foundItem.count({ where: { status: 'APPROVED' } }),
      prisma.foundItem.count({ where: { status: 'REJECTED' } }),
      prisma.claimRequest.count(),
      prisma.claimRequest.count({ where: { status: 'PENDING' } }),
      prisma.claimRequest.count({ where: { status: 'APPROVED' } }),
      prisma.claimRequest.count({ where: { status: 'REJECTED' } }),
      prisma.lostItem.groupBy({ by: ['category'], _count: { category: true } }),
      prisma.foundItem.groupBy({ by: ['category'], _count: { category: true } }),
      prisma.lostItem.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { username: true } } },
      }),
      prisma.foundItem.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { user: { select: { username: true } } },
      }),
    ]);

    const categoryMap = new Map<string, { category: string; lost: number; found: number }>();
    for (const row of lostByCategory) {
      categoryMap.set(row.category, {
        category: row.category,
        lost: row._count.category,
        found: 0,
      });
    }
    for (const row of foundByCategory) {
      const existing = categoryMap.get(row.category) || {
        category: row.category,
        lost: 0,
        found: 0,
      };
      existing.found = row._count.category;
      categoryMap.set(row.category, existing);
    }

    const successfulReunions = markedFoundLostItems + approvedFoundItems;

    res.json({
      success: true,
      data: {
        users: {
          total: totalUsers,
          active: activeUsers,
          inactive: totalUsers - activeUsers,
        },
        items: {
          totalLost: totalLostItems,
          lostResolved: markedFoundLostItems,
          totalFound: totalFoundItems,
          foundApproved: approvedFoundItems,
          foundRejected: rejectedFoundItems,
          totalReported: totalLostItems + totalFoundItems,
          successfulReunions,
        },
        claims: {
          total: totalClaims,
          pending: pendingClaims,
          approved: approvedClaims,
          rejected: rejectedClaims,
        },
        categories: Array.from(categoryMap.values()).sort(
          (a, b) => b.lost + b.found - (a.lost + a.found)
        ),
        recentActivity: {
          lost: recentLost,
          found: recentFound,
        },
      },
    });
  } catch (err) {
    next(err);
  }
});

router.get('/users', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
    const statusFilter = typeof req.query.status === 'string' ? req.query.status : 'ALL';

    const where: Record<string, unknown> = {};
    if (statusFilter === 'ACTIVE') where.isActive = true;
    if (statusFilter === 'INACTIVE') where.isActive = false;
    if (search) {
      where.OR = [{ username: { contains: search } }, { email: { contains: search } }];
    }

    const users = await prisma.user.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        phone: true,
        createdAt: true,
        _count: {
          select: {
            lostItems: true,
            foundItems: true,
            claims: true,
          },
        },
      },
    });

    res.json({ success: true, data: users });
  } catch (err) {
    next(err);
  }
});

const statusSchema = z.object({
  isActive: z.boolean(),
});

router.patch('/users/:id/status', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const { isActive } = statusSchema.parse(req.body);

    if (id === req.user!.id && !isActive) {
      res.status(400).json({
        success: false,
        message: 'You cannot deactivate your own administrator account.',
      });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { isActive },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    res.json({
      success: true,
      message: isActive ? 'User account activated.' : 'User account deactivated.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

const roleSchema = z.object({
  role: z.enum(['USER', 'ADMIN']),
});

router.patch('/users/:id/role', async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const id = String(req.params.id);
    const { role } = roleSchema.parse(req.body);

    if (id === req.user!.id && role !== 'ADMIN') {
      res.status(400).json({
        success: false,
        message: 'You cannot remove your own administrator privileges.',
      });
      return;
    }

    const updated = await prisma.user.update({
      where: { id },
      data: { role },
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
      },
    });

    res.json({
      success: true,
      message: `User role updated to ${role}.`,
      data: updated,
    });
  } catch (err) {
    next(err);
  }
});

export default router;
