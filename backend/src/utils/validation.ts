import { z } from 'zod';

export const ITEM_CATEGORIES = [
  'Wallet',
  'Phone',
  'Keys',
  'Backpack',
  'Documents',
  'Electronics',
  'Jewelry',
  'Clothing',
  'Other',
] as const;

const optionalText = z.string().trim().optional().or(z.literal(''));

export const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, 'Username must be at least 3 characters.')
      .max(30, 'Username must be at most 30 characters.')
      .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, dots, underscores, and hyphens.'),
    email: z.string().trim().email('Please provide a valid email address.'),
    password: z.string().min(6, 'Password must be at least 6 characters.').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match.',
    path: ['confirmPassword'],
  });

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, 'Username or email address is required.'),
  password: z.string().min(1, 'Password is required.'),
});

export const updateProfileSchema = z.object({
  username: z
    .string()
    .trim()
    .min(3, 'Username must be at least 3 characters.')
    .max(30, 'Username must be at most 30 characters.')
    .regex(/^[a-zA-Z0-9_.-]+$/, 'Username may only contain letters, numbers, dots, underscores, and hyphens.'),
  email: z.string().trim().email('Please provide a valid email address.'),
  phone: optionalText,
  bio: z.string().trim().max(300, 'Bio must be at most 300 characters.').optional().or(z.literal('')),
});

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(6, 'New password must be at least 6 characters.').max(100),
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    message: 'New passwords do not match.',
    path: ['confirmPassword'],
  });

export const lostItemSchema = z.object({
  category: z.string().trim().min(1, 'Item category is required.'),
  title: z.string().trim().min(3, 'Short item name must be at least 3 characters.').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000),
  lostDate: optionalText,
  location: optionalText,
  contactPhone: optionalText,
  contactEmail: z.string().trim().email('Please provide a valid contact email.').optional().or(z.literal('')),
  imageUrl: optionalText,
});

export const updateLostItemSchema = lostItemSchema.partial().extend({
  status: z.enum(['LOST', 'FOUND']).optional(),
});

export const foundItemSchema = z.object({
  category: z.string().trim().min(1, 'Item category is required.'),
  title: z.string().trim().min(3, 'Short item name must be at least 3 characters.').max(120),
  description: z.string().trim().min(10, 'Description must be at least 10 characters.').max(2000),
  foundDate: z.string().trim().min(1, 'Date found is required.'),
  location: z.string().trim().min(2, 'Location found is required.').max(200),
  contactPhone: optionalText,
  contactEmail: z.string().trim().email('Please provide a valid contact email.').optional().or(z.literal('')),
  imageUrl: optionalText,
});

export const updateFoundItemSchema = foundItemSchema.partial().extend({
  status: z.enum(['OPEN', 'APPROVED', 'REJECTED']).optional(),
});

export const claimSchema = z.object({
  ownershipDetails: z
    .string()
    .trim()
    .min(10, 'Please provide detailed descriptions and distinguishing marks.')
    .max(2000),
  lostAccount: z
    .string()
    .trim()
    .min(10, 'Please describe when and where you lost this item.')
    .max(2000),
  proofOfPurchase: optionalText,
  proofImageUrl: optionalText,
  matchingAccessories: optionalText,
  securityFeatures: optionalText,
  thirdPartyConfirmation: optionalText,
  contactPhone: optionalText,
  contactEmail: z.string().trim().email('Please provide a valid contact email.').optional().or(z.literal('')),
});

export const claimDecisionSchema = z.object({
  status: z.enum(['APPROVED', 'REJECTED']),
  reviewerNote: optionalText,
});
