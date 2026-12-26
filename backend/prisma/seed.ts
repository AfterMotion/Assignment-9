import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding Backtrack Lost & Found database...');

  await prisma.claimRequest.deleteMany();
  await prisma.foundItem.deleteMany();
  await prisma.lostItem.deleteMany();
  await prisma.user.deleteMany();

  const userPasswordHash = await bcrypt.hash('Password123!', 10);
  const adminPasswordHash = await bcrypt.hash('Admin123!', 10);

  const alex = await prisma.user.create({
    data: {
      username: 'alex_rivera',
      email: 'alex@backtrack.local',
      passwordHash: userPasswordHash,
      role: 'USER',
      isActive: true,
      phone: '+1 (555) 214-8890',
      bio: 'Daily commuter on the Green Line and library regular.',
    },
  });

  const maya = await prisma.user.create({
    data: {
      username: 'maya_chen',
      email: 'maya@backtrack.local',
      passwordHash: userPasswordHash,
      role: 'USER',
      isActive: true,
      phone: '+1 (555) 390-4412',
      bio: 'Neighborhood volunteer helping reunite lost belongings.',
    },
  });

  const samir = await prisma.user.create({
    data: {
      username: 'samir_patel',
      email: 'samir@backtrack.local',
      passwordHash: userPasswordHash,
      role: 'USER',
      isActive: true,
      phone: '+1 (555) 602-1194',
      bio: 'Graduate student and cyclist.',
    },
  });

  const inactiveUser = await prisma.user.create({
    data: {
      username: 'archived_member',
      email: 'archived@backtrack.local',
      passwordHash: userPasswordHash,
      role: 'USER',
      isActive: false,
      bio: 'Sample deactivated user for admin management testing.',
    },
  });

  const admin = await prisma.user.create({
    data: {
      username: 'admin_sara',
      email: 'admin@backtrack.local',
      passwordHash: adminPasswordHash,
      role: 'ADMIN',
      isActive: true,
      phone: '+1 (555) 800-0100',
      bio: 'Registry coordinator and community safety administrator.',
    },
  });

  // 7 Lost Items (top 5 appear on Home Page)
  const lostItemsData = [
    {
      userId: alex.id,
      category: 'Wallet',
      title: 'Chestnut Leather Bifold Wallet',
      description:
        'Bellroy Slim Sleeve bifold wallet in chestnut brown leather. Slight scuff near the bottom right corner and a silver transit clip tucked inside the inner flap.',
      lostDate: new Date('2026-12-23T17:30:00Z'),
      location: 'Central Station Platform B',
      contactPhone: '+1 (555) 214-8890',
      contactEmail: 'alex@backtrack.local',
      imageUrl: '/samples/wallet.svg',
      status: 'LOST',
    },
    {
      userId: samir.id,
      category: 'Keys',
      title: 'Brass Apartment Keys on Blue Carabiner',
      description:
        'Set of three keys (two brass Schlage house keys and one black mailbox key) attached to a matte blue aluminum carabiner with a small brass tag.',
      lostDate: new Date('2026-12-24T09:15:00Z'),
      location: 'Riverside Bike Path near Oak Bridge',
      contactPhone: '+1 (555) 602-1194',
      contactEmail: 'samir@backtrack.local',
      imageUrl: '/samples/keys.svg',
      status: 'LOST',
    },
    {
      userId: maya.id,
      category: 'Electronics',
      title: 'Sony WH-1000XM5 Headphones in Charcoal Case',
      description:
        'Matte black over-ear wireless headphones inside a grey fabric hard shell zip case. A small circular yellow sticker is on the inside lid of the case.',
      lostDate: new Date('2026-12-22T14:00:00Z'),
      location: 'Civic Library Reading Room 3F',
      contactPhone: '+1 (555) 390-4412',
      contactEmail: 'maya@backtrack.local',
      imageUrl: '/samples/headphones.svg',
      status: 'LOST',
    },
    {
      userId: alex.id,
      category: 'Phone',
      title: 'iPhone 15 Pro in Forest Green Silicone Case',
      description:
        'Space black iPhone 15 Pro with a MagSafe forest green silicone case. Lock screen shows a mountain ridge photograph. Battery was nearly drained.',
      lostDate: new Date('2026-12-25T11:20:00Z'),
      location: 'Harbor Street Roasters Patio',
      contactPhone: '+1 (555) 214-8890',
      contactEmail: 'alex@backtrack.local',
      imageUrl: '/samples/phone.svg',
      status: 'LOST',
    },
    {
      userId: samir.id,
      category: 'Backpack',
      title: 'Olive Canvas Rolltop Commuter Pack',
      description:
        '22L waxed olive canvas backpack with leather buckle straps and a reflective strip on the front pocket. Contains a spiral notebook and rain shell.',
      lostDate: new Date('2026-12-21T19:00:00Z'),
      location: 'Union Bus Terminal Gate 4',
      contactEmail: 'samir@backtrack.local',
      imageUrl: '/samples/backpack.svg',
      status: 'LOST',
    },
    {
      userId: maya.id,
      category: 'Jewelry',
      title: 'Silver Seiko Presage Dress Watch',
      description:
        'Automatic mechanical watch with an ice-blue textured dial and dark navy leather strap. Initials engraved faintly on the stainless caseback.',
      lostDate: new Date('2026-12-18T16:45:00Z'),
      location: 'Maple Park Locker Room',
      contactPhone: '+1 (555) 390-4412',
      contactEmail: 'maya@backtrack.local',
      imageUrl: '/samples/watch.svg',
      status: 'FOUND',
    },
    {
      userId: inactiveUser.id,
      category: 'Documents',
      title: 'Clear Folio with Architectural Sketches',
      description:
        'A4 snap-button document folder containing drafted elevation sheets and a green fountain pen.',
      lostDate: new Date('2026-12-15T10:00:00Z'),
      location: 'North Quad Courtyard',
      contactEmail: 'archived@backtrack.local',
      status: 'FOUND',
    },
  ];

  for (const item of lostItemsData) {
    await prisma.lostItem.create({ data: item });
  }

  // Found Items
  const foundWallet = await prisma.foundItem.create({
    data: {
      userId: maya.id,
      category: 'Wallet',
      title: 'Brown Leather Slim Wallet Found Near Ticket Kiosk',
      description:
        'Picked up a slim brown leather wallet sitting on the bench beside the south ticket machines. Holding it safely for verification.',
      foundDate: new Date('2026-12-23T18:10:00Z'),
      location: 'Central Station South Concourse',
      contactPhone: '+1 (555) 390-4412',
      contactEmail: 'maya@backtrack.local',
      imageUrl: '/samples/wallet.svg',
      status: 'OPEN',
    },
  });

  const foundGlasses = await prisma.foundItem.create({
    data: {
      userId: alex.id,
      category: 'Other',
      title: 'Tortoiseshell Prescription Glasses in Black Case',
      description:
        'Found a pair of round tortoiseshell eyeglasses inside a hard matte black clamshell case on table 6 near the window.',
      foundDate: new Date('2026-12-24T13:05:00Z'),
      location: 'Civic Library Cafe',
      contactPhone: '+1 (555) 214-8890',
      contactEmail: 'alex@backtrack.local',
      imageUrl: '/samples/glasses.svg',
      status: 'OPEN',
    },
  });

  const foundEarbuds = await prisma.foundItem.create({
    data: {
      userId: samir.id,
      category: 'Electronics',
      title: 'White Wireless Earbuds Charging Case',
      description:
        'Found a white charging case with a small braided navy lanyard attached to the side loop near the bike racks.',
      foundDate: new Date('2026-12-22T08:45:00Z'),
      location: 'Westgate Commuter Rail Rack',
      contactPhone: '+1 (555) 602-1194',
      contactEmail: 'samir@backtrack.local',
      imageUrl: '/samples/earbuds.svg',
      status: 'APPROVED',
    },
  });

  const foundKeys = await prisma.foundItem.create({
    data: {
      userId: maya.id,
      category: 'Keys',
      title: 'Keyring with Brass Tag and Two House Keys',
      description:
        'Spotted a key set clipped to a blue aluminum carabiner resting on the wooden railing along the river path.',
      foundDate: new Date('2026-12-24T10:30:00Z'),
      location: 'Riverside Path East Bench',
      contactEmail: 'maya@backtrack.local',
      imageUrl: '/samples/keys.svg',
      status: 'OPEN',
    },
  });

  // Claims
  await prisma.claimRequest.create({
    data: {
      foundItemId: foundWallet.id,
      claimantId: alex.id,
      status: 'PENDING',
      ownershipDetails:
        'It is a Bellroy Slim Sleeve in chestnut leather with a slight scratch on the bottom right corner and a silver clip inside the hidden slot.',
      lostAccount:
        'I tapped my transit card at Central Station around 5:25 PM on December 23 and set my bag on the bench by the south kiosk while adjusting my coat.',
      proofOfPurchase: 'Order receipt #BLR-88412 from October 2025.',
      matchingAccessories: 'Silver transit clip inside the right sleeve and a blue library card.',
      securityFeatures: 'Initials A.R. stamped lightly inside the bill pocket.',
      contactPhone: '+1 (555) 214-8890',
      contactEmail: 'alex@backtrack.local',
    },
  });

  await prisma.claimRequest.create({
    data: {
      foundItemId: foundEarbuds.id,
      claimantId: alex.id,
      status: 'APPROVED',
      ownershipDetails:
        'AirPods Pro 2nd Gen with a navy braided wrist strap and custom engraving inside the lid.',
      lostAccount:
        'Fell out of my jacket pocket while locking my bicycle at Westgate station around 8:15 AM.',
      proofOfPurchase: 'Apple Store serial ending in K9Q2.',
      securityFeatures: 'Pairs automatically as Alex Earbuds via Find My.',
      contactPhone: '+1 (555) 214-8890',
      contactEmail: 'alex@backtrack.local',
      reviewerNote: 'Serial number and lid engraving verified during pickup at Westgate.',
    },
  });

  await prisma.claimRequest.create({
    data: {
      foundItemId: foundGlasses.id,
      claimantId: samir.id,
      status: 'REJECTED',
      ownershipDetails: 'Round brown glasses in a black case.',
      lostAccount: 'Left at the library cafe earlier this week.',
      contactEmail: 'samir@backtrack.local',
      reviewerNote: 'Prescription strength and frame brand did not match the item in hand.',
    },
  });

  console.log('Seed complete.');
  console.log('Users created:', {
    user1: `${alex.username} (${alex.email})`,
    user2: `${maya.username} (${maya.email})`,
    admin: `${admin.username} (${admin.email})`,
  });
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
