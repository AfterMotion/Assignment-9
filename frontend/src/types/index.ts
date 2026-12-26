export type UserRole = 'USER' | 'ADMIN';

export interface User {
  id: string;
  username: string;
  email: string;
  role: UserRole;
  isActive: boolean;
  phone?: string | null;
  bio?: string | null;
  createdAt: string;
}

export interface LostItem {
  id: string;
  userId: string;
  category: string;
  title: string;
  description: string;
  lostDate?: string | null;
  location?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  imageUrl?: string | null;
  status: 'LOST' | 'FOUND';
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
    email?: string;
  };
  potentialMatches?: Array<{
    id: string;
    title: string;
    category: string;
    location: string;
    foundDate: string;
    imageUrl?: string | null;
    status: string;
  }>;
}

export interface ClaimRequest {
  id: string;
  foundItemId: string;
  claimantId: string;
  status: 'PENDING' | 'APPROVED' | 'REJECTED';
  ownershipDetails: string;
  lostAccount: string;
  proofOfPurchase?: string | null;
  proofImageUrl?: string | null;
  matchingAccessories?: string | null;
  securityFeatures?: string | null;
  thirdPartyConfirmation?: string | null;
  contactPhone?: string | null;
  contactEmail?: string | null;
  reviewerNote?: string | null;
  createdAt: string;
  updatedAt: string;
  claimant?: {
    id: string;
    username: string;
    email: string;
  };
  foundItem?: {
    id: string;
    title: string;
    category: string;
    description: string;
    location: string;
    foundDate: string;
    contactPhone?: string | null;
    contactEmail?: string | null;
    imageUrl?: string | null;
    status: string;
    user?: {
      id: string;
      username: string;
      email: string;
    };
  };
}

export interface FoundItem {
  id: string;
  userId: string;
  category: string;
  title: string;
  description: string;
  foundDate: string;
  location: string;
  contactPhone?: string | null;
  contactEmail?: string | null;
  imageUrl?: string | null;
  status: 'OPEN' | 'APPROVED' | 'REJECTED';
  createdAt: string;
  updatedAt: string;
  user?: {
    id: string;
    username: string;
  };
  _count?: {
    claims: number;
  };
  claims?: ClaimRequest[];
  myClaim?: ClaimRequest | null;
  potentialMatches?: Array<{
    id: string;
    title: string;
    category: string;
    location?: string | null;
    lostDate?: string | null;
    imageUrl?: string | null;
    status: string;
  }>;
}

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
