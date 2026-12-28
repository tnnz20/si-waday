import {
  changePasswordSchema,
  extractSettingsFieldErrors,
  updateAdminSelfProfileSchema,
  updateSelfProfileSchema,
} from '@/schema/settings';
import assert from 'node:assert/strict';
import { describe, it } from 'node:test';

describe('settings Zod schemas', () => {
  it('accepts valid base self profile and normalizes empty optional strings to null', () => {
    const parsed = updateSelfProfileSchema.safeParse({
      fullName: '  Budi Santoso  ',
      email: '  BUDI@TapinKab.go.id ',
      gender: 'male',
      phone: '',
      bio: '   ',
    });

    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal(parsed.data.fullName, 'Budi Santoso');
      assert.equal(parsed.data.email, 'budi@tapinkab.go.id');
      assert.equal(parsed.data.phone, null);
      assert.equal(parsed.data.bio, null);
    }
  });

  it('strips restricted fields from non-admin self profile payload', () => {
    const parsed = updateSelfProfileSchema.safeParse({
      fullName: 'Moderator Tapin',
      email: 'mod@tapinkab.go.id',
      gender: 'female',
      phone: '081234567890',
      bio: 'Moderator wilayah Tapin Selatan',
      slug: 'hacked-admin',
      position: 'Super Admin',
      party: 'Partai X',
      commission: 'Komisi I',
      regionId: '00000000-0000-0000-0000-000000000000',
    });

    assert.equal(parsed.success, true);
    if (parsed.success) {
      assert.equal('slug' in parsed.data, false);
      assert.equal('position' in parsed.data, false);
      assert.equal('party' in parsed.data, false);
      assert.equal('commission' in parsed.data, false);
      assert.equal('regionId' in parsed.data, false);
    }
  });

  it('rejects invalid phone, email, and overly long bio', () => {
    const parsed = updateSelfProfileSchema.safeParse({
      fullName: 'AB',
      email: 'bukan-email',
      gender: 'male',
      phone: '12345',
      bio: 'x'.repeat(501),
    });

    assert.equal(parsed.success, false);
    if (!parsed.success) {
      const errors = extractSettingsFieldErrors(parsed.error);
      assert.ok(errors.fullName);
      assert.ok(errors.email);
      assert.ok(errors.phone);
      assert.ok(errors.bio);
    }
  });

  it('validates admin slug and optional position', () => {
    const valid = updateAdminSelfProfileSchema.safeParse({
      fullName: 'Administrator Si Wadai',
      email: 'admin@siwadai.tapinkab.go.id',
      gender: 'male',
      phone: '+6281234567890',
      bio: 'Super admin',
      slug: 'Admin.Tapin_01',
      position: 'Super Administrator',
    });
    assert.equal(valid.success, true);
    if (valid.success) {
      assert.equal(valid.data.slug, 'admin.tapin_01');
      assert.equal(valid.data.position, 'Super Administrator');
    }

    const invalid = updateAdminSelfProfileSchema.safeParse({
      fullName: 'Administrator Si Wadai',
      email: 'admin@siwadai.tapinkab.go.id',
      gender: 'male',
      slug: 'bad slug!',
      position: 'p'.repeat(101),
    });
    assert.equal(invalid.success, false);
    if (!invalid.success) {
      const errors = extractSettingsFieldErrors(invalid.error);
      assert.ok(errors.slug);
      assert.ok(errors.position);
    }

    const twoCharSlug = updateAdminSelfProfileSchema.safeParse({
      fullName: 'Administrator Si Wadai',
      email: 'admin@siwadai.tapinkab.go.id',
      gender: 'male',
      slug: 'ab',
    });
    assert.equal(twoCharSlug.success, true);

    const oneCharSlug = updateAdminSelfProfileSchema.safeParse({
      fullName: 'Administrator Si Wadai',
      email: 'admin@siwadai.tapinkab.go.id',
      gender: 'male',
      slug: 'a',
    });
    assert.equal(oneCharSlug.success, false);
    if (!oneCharSlug.success) {
      const errors = extractSettingsFieldErrors(oneCharSlug.error);
      assert.equal(errors.slug, 'Username minimal 2 karakter.');
    }
  });

  it('validates changePasswordSchema rules (policy, same-as-current, mismatch)', () => {
    const weak = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword!1',
      newPassword: 'weak',
      confirmPassword: 'weak',
    });
    assert.equal(weak.success, false);
    if (!weak.success) {
      const errors = extractSettingsFieldErrors(weak.error);
      assert.ok(errors.newPassword);
    }

    const same = changePasswordSchema.safeParse({
      currentPassword: 'SamePassword!1',
      newPassword: 'SamePassword!1',
      confirmPassword: 'SamePassword!1',
    });
    assert.equal(same.success, false);
    if (!same.success) {
      const errors = extractSettingsFieldErrors(same.error);
      assert.equal(
        errors.newPassword,
        'Kata sandi baru tidak boleh sama dengan kata sandi saat ini.'
      );
    }

    const mismatch = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword!1',
      newPassword: 'NewPassword!2',
      confirmPassword: 'OtherPassword!3',
    });
    assert.equal(mismatch.success, false);
    if (!mismatch.success) {
      const errors = extractSettingsFieldErrors(mismatch.error);
      assert.equal(errors.confirmPassword, 'Konfirmasi kata sandi baru tidak cocok.');
    }

    const ok = changePasswordSchema.safeParse({
      currentPassword: 'OldPassword!1',
      newPassword: 'NewPassword!2',
      confirmPassword: 'NewPassword!2',
    });
    assert.equal(ok.success, true);
  });
});
