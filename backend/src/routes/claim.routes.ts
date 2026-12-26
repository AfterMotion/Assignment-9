import { Router, Response } from 'express';
import { prisma } from '../lib/prisma';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { claimDecisionSchema, claimSchema } from '../utils/validation';

const router = Router();

router.get('/mine', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const claims = await prisma.claimRequest.findMany({
      where: { claimantId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      include: {
        foundItem: {
          select: {
            id: true,
            title: true,
            category: true,
            description: true,
            location: true,
            foundDate: true,
            contactPhone: true,
            contactEmail: true,
            imageUrl: true,
            status: true,
            user: {
              select: { id: true, username: true, email: true },
            },
          },
        },
      },
    });

    res.json({ success: true, data: claims });
  } catch (err) {
    next(err);
  }
});

router.post(
  '/found-item/:foundItemId',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const foundItemId = String(req.params.foundItemId);
      const foundItem = await prisma.foundItem.findUnique({ where: { id: foundItemId } });

      if (!foundItem) {
        res.status(404).json({ success: false, message: 'Found item report not found.' });
        return;
      }

      if (foundItem.userId === req.user!.id) {
        res.status(400).json({
          success: false,
          message: 'You cannot submit a claim on an item you reported yourself.',
        });
        return;
      }

      if (foundItem.status === 'APPROVED') {
        res.status(400).json({
          success: false,
          message: 'This found item has already been reunited with its verified owner.',
        });
        return;
      }

      const existingPending = await prisma.claimRequest.findFirst({
        where: {
          foundItemId,
          claimantId: req.user!.id,
          status: 'PENDING',
        },
      });

      if (existingPending) {
        res.status(409).json({
          success: false,
          message: 'You already have a pending claim request for this item.',
        });
        return;
      }

      const data = claimSchema.parse(req.body);
      const claim = await prisma.claimRequest.create({
        data: {
          foundItemId,
          claimantId: req.user!.id,
          ownershipDetails: data.ownershipDetails,
          lostAccount: data.lostAccount,
          proofOfPurchase: data.proofOfPurchase || null,
          proofImageUrl: data.proofImageUrl || null,
          matchingAccessories: data.matchingAccessories || null,
          securityFeatures: data.securityFeatures || null,
          thirdPartyConfirmation: data.thirdPartyConfirmation || null,
          contactPhone: data.contactPhone || null,
          contactEmail: data.contactEmail || req.user!.email,
          status: 'PENDING',
        },
      });

      res.status(201).json({
        success: true,
        message: 'Claim request submitted for finder verification.',
        data: claim,
      });
    } catch (err) {
      next(err);
    }
  }
);

router.patch(
  '/:id/decision',
  authenticate,
  async (req: AuthenticatedRequest, res: Response, next) => {
    try {
      const id = String(req.params.id);
      const claim = await prisma.claimRequest.findUnique({
        where: { id },
        include: { foundItem: true },
      });

      if (!claim) {
        res.status(404).json({ success: false, message: 'Claim request not found.' });
        return;
      }

      if (claim.foundItem.userId !== req.user!.id && req.user!.role !== 'ADMIN') {
        res.status(403).json({
          success: false,
          message: 'Only the finder or an administrator can review this claim.',
        });
        return;
      }

      const data = claimDecisionSchema.parse(req.body);

      const updatedClaim = await prisma.$transaction(async (tx) => {
        const updated = await tx.claimRequest.update({
          where: { id },
          data: {
            status: data.status,
            reviewerNote: data.reviewerNote || null,
          },
        });

        if (data.status === 'APPROVED') {
          await tx.foundItem.update({
            where: { id: claim.foundItemId },
            data: { status: 'APPROVED' },
          });
        }

        return updated;
      });

      res.json({
        success: true,
        message:
          data.status === 'APPROVED'
            ? 'Claim approved and item marked as reunited.'
            : 'Claim rejected.',
        data: updatedClaim,
      });
    } catch (err) {
      next(err);
    }
  }
);

export default router;
