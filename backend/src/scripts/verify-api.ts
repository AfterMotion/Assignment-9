import assert from 'node:assert/strict';
import http from 'node:http';
import { createApp } from '../app';
import { prisma } from '../lib/prisma';

async function request(
  baseUrl: string,
  path: string,
  options: RequestInit = {}
): Promise<{ status: number; body: any }> {
  const res = await fetch(`${baseUrl}${path}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
  });
  const body = await res.json();
  return { status: res.status, body };
}

async function run() {
  const app = createApp();
  const server = http.createServer(app);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', resolve));
  const addr = server.address() as { port: number };
  const baseUrl = `http://127.0.0.1:${addr.port}/api`;

  try {
    console.log('1. Checking health endpoint...');
    const health = await request(baseUrl, '/health');
    assert.equal(health.status, 200);
    assert.equal(health.body.success, true);

    console.log('2. Testing registration & login...');
    const uniqueSuffix = Date.now();
    const reg = await request(baseUrl, '/auth/register', {
      method: 'POST',
      body: JSON.stringify({
        username: `tester_${uniqueSuffix}`,
        email: `tester_${uniqueSuffix}@backtrack.local`,
        password: 'TestUser123!',
        confirmPassword: 'TestUser123!',
      }),
    });
    assert.equal(reg.status, 201);
    const userToken = reg.body.data.token as string;
    assert.ok(userToken);

    const me = await request(baseUrl, '/auth/me', {
      headers: { Authorization: `Bearer ${userToken}` },
    });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.username, `tester_${uniqueSuffix}`);

    console.log('3. Testing lost item creation, filter, mark as found, and delete...');
    const lostCreate = await request(baseUrl, '/lost-items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        category: 'Wallet',
        title: 'Verification Test Wallet',
        description: 'Black leather cardholder lost during integration test.',
        location: 'Test Station Gate 1',
      }),
    });
    assert.equal(lostCreate.status, 201);
    const lostId = lostCreate.body.data.id as string;

    const lostFilter = await request(baseUrl, '/lost-items?category=Wallet&search=Verification');
    assert.equal(lostFilter.status, 200);
    assert.ok(lostFilter.body.data.items.some((i: any) => i.id === lostId));

    const markFound = await request(baseUrl, `/lost-items/${lostId}`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({ status: 'FOUND' }),
    });
    assert.equal(markFound.status, 200);
    assert.equal(markFound.body.data.status, 'FOUND');

    console.log('4. Testing found item creation & claim verification flow...');
    const finderLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier: 'maya@backtrack.local',
        password: 'Password123!',
      }),
    });
    assert.equal(finderLogin.status, 200);
    const finderToken = finderLogin.body.data.token as string;

    const foundCreate = await request(baseUrl, '/found-items', {
      method: 'POST',
      headers: { Authorization: `Bearer ${finderToken}` },
      body: JSON.stringify({
        category: 'Keys',
        title: 'Test Found Silver Keyring',
        description: 'Silver keyring with two apartment keys found near cafe.',
        foundDate: '2026-12-26',
        location: 'Downtown Cafe',
      }),
    });
    assert.equal(foundCreate.status, 201);
    const foundId = foundCreate.body.data.id as string;

    const claimCreate = await request(baseUrl, `/claims/found-item/${foundId}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${userToken}` },
      body: JSON.stringify({
        ownershipDetails: 'Silver ring with brass tag engraved M204.',
        lostAccount: 'Dropped while unlocking my bike outside Downtown Cafe.',
      }),
    });
    assert.equal(claimCreate.status, 201);
    const claimId = claimCreate.body.data.id as string;

    const approveClaim = await request(baseUrl, `/claims/${claimId}/decision`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${finderToken}` },
      body: JSON.stringify({
        status: 'APPROVED',
        reviewerNote: 'Engraved tag confirmed.',
      }),
    });
    assert.equal(approveClaim.status, 200);
    assert.equal(approveClaim.body.data.status, 'APPROVED');

    console.log('5. Testing admin login, metrics, and user management...');
    const adminLogin = await request(baseUrl, '/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        identifier: 'admin@backtrack.local',
        password: 'Admin123!',
      }),
    });
    assert.equal(adminLogin.status, 200);
    const adminToken = adminLogin.body.data.token as string;

    const metrics = await request(baseUrl, '/admin/metrics', {
      headers: { Authorization: `Bearer ${adminToken}` },
    });
    assert.equal(metrics.status, 200);
    assert.ok(metrics.body.data.items.totalReported >= 1);

    const newUserId = reg.body.data.user.id as string;
    const deactivate = await request(baseUrl, `/admin/users/${newUserId}/status`, {
      method: 'PATCH',
      headers: { Authorization: `Bearer ${adminToken}` },
      body: JSON.stringify({ isActive: false }),
    });
    assert.equal(deactivate.status, 200);
    assert.equal(deactivate.body.data.isActive, false);

    // Cleanup test records so seed stays clean
    await prisma.claimRequest.delete({ where: { id: claimId } });
    await prisma.foundItem.delete({ where: { id: foundId } });
    await prisma.lostItem.delete({ where: { id: lostId } });
    await prisma.user.delete({ where: { id: newUserId } });

    console.log('All API integration assertions passed.');
  } finally {
    server.close();
    await prisma.$disconnect();
  }
}

run().catch((err) => {
  console.error('Verification failed:', err);
  process.exit(1);
});
