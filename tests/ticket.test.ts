import 'dotenv/config';
import { eq, inArray } from 'drizzle-orm';
import assert from 'node:assert/strict';
import test from 'node:test';

import { db } from '../app/db/index.server';
import { regions, tickets, userProfiles, users } from '../app/db/schema/schema';
import {
  createTicket,
  generateTicketNumber,
  getPublicTicketByNumber,
  getTicketByNumber,
  handleSurveyAction,
  maskNik,
  submitTicketSatisfaction,
  validatePublicDprdRepresentative,
} from '../app/lib/ticket.server';
import { aspirationStepSchema } from '../app/schema/form';

const createdTicketIds: string[] = [];
const createdUserIds: string[] = [];

test.after(async () => {
  if (createdTicketIds.length > 0) {
    await db.delete(tickets).where(inArray(tickets.id, createdTicketIds));
  }
  if (createdUserIds.length > 0) {
    await db.delete(users).where(inArray(users.id, createdUserIds));
  }
  await db.$client.end();
});

test('generateTicketNumber generates valid ASP format for dapil', () => {
  const number = generateTicketNumber('dapil');
  assert.match(number, /^ASP-\d{4}-\d{4}$/);
});

test('generateTicketNumber generates valid ADU format for masyarakat', () => {
  const number = generateTicketNumber('masyarakat');
  assert.match(number, /^ADU-\d{4}-\d{4}$/);
});

test('maskNik hides middle digits for civic privacy', () => {
  assert.equal(maskNik('6305012345678901'), '630501******8901');
  assert.equal(maskNik('12345'), '12345');
});

test('createTicket, getTicketByNumber, getPublicTicketByNumber, and submitTicketSatisfaction work end-to-end', async () => {
  const created = await createTicket({
    type: 'dapil',
    reporterNik: '6305012345678901',
    reporterName: 'Warga Uji Coba',
    reporterPhone: '081234567890',
    reporterAddress: 'Jl. Ahmad Yani No. 12, Rantau',
    idCardUrl: '/uploads/ktp/test-ktp.jpg',
    kabupaten: 'KABUPATEN TAPIN',
    kecamatan: 'TAPIN UTARA',
    kelurahan: 'Rantau Kiwa',
    alamatLokasi: 'Depan Pasar Rantau',
    latitude: -2.9304,
    longitude: 115.1485,
    description: 'Perbaikan drainase jalan utama pasar',
  });
  createdTicketIds.push(created.id);

  assert.ok(created.id);
  assert.match(created.ticketNumber, /^ASP-\d{4}-\d{4}$/);
  assert.equal(created.type, 'dapil');
  assert.equal(created.status, 'menunggu_verifikasi');

  const fetched = await getTicketByNumber(created.ticketNumber);
  assert.ok(fetched);
  assert.equal(fetched.reporterName, 'Warga Uji Coba');

  // Public lookup must redact PII columns & internal staff/id fields
  const publicTicket = await getPublicTicketByNumber(created.ticketNumber);
  assert.ok(publicTicket);
  assert.equal(publicTicket.ticketNumber, created.ticketNumber);
  assert.equal(publicTicket.maskedNik, '630501******8901');
  assert.equal('reporterNik' in publicTicket, false);
  assert.equal('reporterPhone' in publicTicket, false);
  assert.equal('reporterEmail' in publicTicket, false);
  assert.equal('reporterAddress' in publicTicket, false);
  assert.equal('idCardUrl' in publicTicket, false);
  assert.equal('assignedTo' in publicTicket, false);
  assert.equal('id' in publicTicket, false);

  const surveyed = await submitTicketSatisfaction(created.ticketNumber, {
    rating: 5,
    aspects: ['Formulir Mudah Dipahami', 'Kecepatan Akses Lancar'],
    feedback: 'Pelayanan responsif dan sangat membantu',
  });
  assert.ok(surveyed);
  assert.equal(surveyed.rating, 5);
  assert.deepEqual(surveyed.aspects, ['Formulir Mudah Dipahami', 'Kecepatan Akses Lancar']);
  assert.equal(surveyed.type, 'submission');
});

test('handleSurveyAction returns 404 for unknown tickets and 400 for invalid payloads', async () => {
  const missingForm = new FormData();
  missingForm.append('ticketNumber', 'ASP-MISSING-0000');
  missingForm.append('rating', '5');
  missingForm.append('aspects', '[]');

  const notFoundRes = await handleSurveyAction(missingForm);
  assert.equal(notFoundRes.status, 404);
  const notFoundBody = (await notFoundRes.json()) as { success: boolean; error?: string };
  assert.equal(notFoundBody.success, false);

  const invalidForm = new FormData();
  invalidForm.append('ticketNumber', '');
  const badRequestRes = await handleSurveyAction(invalidForm);
  assert.equal(badRequestRes.status, 400);
});

test('aspirationStepSchema rejects non-UUID representativeId and accepts empty/valid UUID', () => {
  const basePayload = {
    dapilId: 'DAPIL-TAPIN-1',
    representativeName: 'Anggota DPRD Test',
    kamusUsulan: 'Perbaikan Jalan & Jembatan',
    permasalahan: 'Deskripsi usulan aspirasi minimal dua puluh karakter.',
    kecamatan: 'Tapin Utara',
    kelurahan: 'Rangda Malingkung',
    alamatLokasi: 'Jl. Ahmad Yani No. 1',
    latitude: -2.9304,
    longitude: 115.1485,
  };

  const validUuid = aspirationStepSchema.safeParse({
    ...basePayload,
    representativeId: '550e8400-e29b-41d4-a716-446655440000',
  });
  assert.equal(validUuid.success, true);

  const blankRepId = aspirationStepSchema.safeParse({
    ...basePayload,
    representativeId: '   ',
  });
  assert.equal(blankRepId.success, true);
  if (blankRepId.success) {
    assert.equal(blankRepId.data.representativeId, '');
  }

  const invalidRepId = aspirationStepSchema.safeParse({
    ...basePayload,
    representativeId: 'not-a-uuid',
  });
  assert.equal(invalidRepId.success, false);
});

test('validatePublicDprdRepresentative rejects malformed UUIDs and mismatched Dapil', async () => {
  assert.deepEqual(await validatePublicDprdRepresentative('', 'DAPIL-TAPIN-1'), { ok: true });

  const malformed = await validatePublicDprdRepresentative('not-a-uuid', 'DAPIL-TAPIN-1');
  assert.equal(malformed.ok, false);

  const missing = await validatePublicDprdRepresentative(
    '00000000-0000-4000-8000-000000000000',
    'DAPIL-TAPIN-1'
  );
  assert.equal(missing.ok, false);

  const [dapil2] = await db
    .select({ id: regions.id })
    .from(regions)
    .where(eq(regions.code, 'DAPIL-TAPIN-2'))
    .limit(1);
  assert.ok(dapil2);

  const uniqueSuffix = Date.now();
  const [insertedUser] = await db
    .insert(users)
    .values({
      email: `test-dprd-guard-${uniqueSuffix}@example.com`,
      passwordHash: 'test-hash',
      role: 'dprd',
      isActive: true,
    })
    .returning({ id: users.id });
  createdUserIds.push(insertedUser.id);

  const [insertedProfile] = await db
    .insert(userProfiles)
    .values({
      userId: insertedUser.id,
      fullName: 'Dewan Uji Dapil 2',
      slug: `dewan-uji-dapil-2-${uniqueSuffix}`,
      gender: 'male',
      regionId: dapil2.id,
    })
    .returning({ id: userProfiles.id });

  const matched = await validatePublicDprdRepresentative(insertedProfile.id, 'DAPIL-TAPIN-2');
  assert.deepEqual(matched, { ok: true });

  const mismatched = await validatePublicDprdRepresentative(insertedProfile.id, 'DAPIL-TAPIN-1');
  assert.equal(mismatched.ok, false);
});
