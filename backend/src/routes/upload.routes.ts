import { Router, Response } from 'express';
import { authenticate, AuthenticatedRequest } from '../middleware/auth';
import { z } from 'zod';

const router = Router();

const uploadSchema = z.object({
  imageBase64: z.string().min(10, 'Image payload is required.'),
});

/**
 * Uploads a base64 image to ImgBB when IMGBB_API_KEY is configured.
 * Falls back cleanly to returning a validated data URL when no external key is set
 * so image uploads still work in local/offline evaluation environments.
 */
router.post('/imgbb', authenticate, async (req: AuthenticatedRequest, res: Response, next) => {
  try {
    const { imageBase64 } = uploadSchema.parse(req.body);
    const apiKey = process.env.IMGBB_API_KEY?.trim();

    // Strip data URL prefix if present for ImgBB API
    const cleanBase64 = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

    if (!apiKey) {
      const normalized = imageBase64.startsWith('data:image/')
        ? imageBase64
        : `data:image/png;base64,${cleanBase64}`;
      res.json({
        success: true,
        provider: 'local-fallback',
        data: { url: normalized },
      });
      return;
    }

    const form = new URLSearchParams();
    form.append('image', cleanBase64);

    const response = await fetch(`https://api.imgbb.com/1/upload?key=${encodeURIComponent(apiKey)}`, {
      method: 'POST',
      body: form,
    });

    const json = (await response.json()) as {
      success?: boolean;
      data?: { url?: string; display_url?: string };
      error?: { message?: string };
    };

    if (!response.ok || !json.success || !json.data?.url) {
      res.status(502).json({
        success: false,
        message: json.error?.message || 'ImgBB upload failed. Please try pasting an image URL.',
      });
      return;
    }

    res.json({
      success: true,
      provider: 'imgbb',
      data: { url: json.data.display_url || json.data.url },
    });
  } catch (err) {
    next(err);
  }
});

export default router;
