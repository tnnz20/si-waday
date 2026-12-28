import assert from 'node:assert/strict';
import test from 'node:test';

import { getValidatedDefaultUserPassword } from '../app/lib/auth.server';
import { loginSchema, passwordSchema } from '../app/schema/auth';

test('passwordSchema enforces minimum 8 characters, 1 uppercase letter, and 1 symbol', () => {
  assert.equal(passwordSchema.safeParse('').success, false);
  assert.equal(passwordSchema.safeParse('Abc1!').success, false);
  assert.equal(passwordSchema.safeParse('abcdef1!').success, false);
  assert.equal(passwordSchema.safeParse('Abcdef12').success, false);
  assert.equal(passwordSchema.safeParse('Abcdef12 ').success, false);

  assert.equal(passwordSchema.safeParse('Admin123!').success, true);
  assert.equal(passwordSchema.safeParse('Dewan2026!').success, true);
  assert.equal(passwordSchema.safeParse('Moderator2026!').success, true);
  assert.equal(passwordSchema.safeParse('Tapin2026!').success, true);
});

test('loginSchema rejects weak passwords with a password field error', () => {
  const weak = loginSchema.safeParse({
    identifier: 'admin@siwaday.tapinkab.go.id',
    password: 'admin123',
  });
  assert.equal(weak.success, false);
  if (!weak.success) {
    assert.ok(weak.error.flatten().fieldErrors.password?.length);
  }

  const strong = loginSchema.safeParse({
    identifier: 'admin@siwaday.tapinkab.go.id',
    password: 'Admin123!',
  });
  assert.equal(strong.success, true);
});

test('loginSchema accepts undefined, null, and string redirectTo values', () => {
  const base = {
    identifier: 'admin@siwaday.tapinkab.go.id',
    password: 'Admin123!',
  };

  assert.equal(loginSchema.safeParse({ ...base, redirectTo: undefined }).success, true);
  assert.equal(loginSchema.safeParse({ ...base, redirectTo: null }).success, true);
  assert.equal(loginSchema.safeParse({ ...base, redirectTo: '/dashboard' }).success, true);
});

test('getValidatedDefaultUserPassword fails closed when missing or weak and accepts compliant values', () => {
  const missing = getValidatedDefaultUserPassword('membuat akun', undefined);
  assert.equal(missing.ok, false);
  if (!missing.ok) {
    assert.match(missing.error, /belum dikonfigurasi/);
  }

  const blank = getValidatedDefaultUserPassword('mereset password', '   ');
  assert.equal(blank.ok, false);
  if (!blank.ok) {
    assert.match(blank.error, /belum dikonfigurasi/);
  }

  const weakAdmin = getValidatedDefaultUserPassword('membuat akun', 'admin123');
  assert.equal(weakAdmin.ok, false);
  if (!weakAdmin.ok) {
    assert.match(weakAdmin.error, /kebijakan kata sandi/);
  }

  const weakPass = getValidatedDefaultUserPassword('mereset password', 'weakpass');
  assert.equal(weakPass.ok, false);
  if (!weakPass.ok) {
    assert.match(weakPass.error, /kebijakan kata sandi/);
  }

  const valid = getValidatedDefaultUserPassword('membuat akun', 'Tapin2026!');
  assert.deepEqual(valid, { ok: true, password: 'Tapin2026!' });
});
