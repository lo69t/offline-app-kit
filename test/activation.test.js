const test = require('node:test');
const assert = require('node:assert');
const { generateKeyPair, createLicense, verifyLicense, machineCode } = require('../lib/activation.js');

const keys = generateKeyPair();
const other = generateKeyPair();
const machine = 'A1B2C3D4E5F60718';

test('كود الجهاز ثابت وطوله 16', () => {
  const code = machineCode();
  assert.strictEqual(code.length, 16);
  assert.strictEqual(code, machineCode());
});

test('ترخيص سليم بيتقبل', () => {
  const license = createLicense({ machine, customer: 'صيدلية النور' }, keys.privateKey);
  const result = verifyLicense(license, keys.publicKey, { machine });
  assert.strictEqual(result.valid, true);
  assert.strictEqual(result.payload.customer, 'صيدلية النور');
  assert.strictEqual(result.payload.machine, machine);
});

test('ترخيص متعدّل بيترفض', () => {
  const license = createLicense({ machine }, keys.privateKey);
  const [body, signature] = license.split('.');
  const tampered = Buffer.from(JSON.stringify({ v: 1, machine: 'FFFFFFFFFFFFFFFF', customer: '', issued: '2026-01-01', expires: null })).toString('base64url');
  const result = verifyLicense(tampered + '.' + signature, keys.publicKey, { machine });
  assert.strictEqual(result.valid, false);
  assert.match(result.reason, /التوقيع/);
});

test('ترخيص موقّع بمفتاح تاني بيترفض', () => {
  const license = createLicense({ machine }, other.privateKey);
  const result = verifyLicense(license, keys.publicKey, { machine });
  assert.strictEqual(result.valid, false);
});

test('ترخيص جهاز تاني بيترفض', () => {
  const license = createLicense({ machine: '1111222233334444' }, keys.privateKey);
  const result = verifyLicense(license, keys.publicKey, { machine });
  assert.strictEqual(result.valid, false);
  assert.match(result.reason, /مش للجهاز/);
});

test('ترخيص ANY بيشتغل على أي جهاز', () => {
  const license = createLicense({ machine: 'any' }, keys.privateKey);
  assert.strictEqual(verifyLicense(license, keys.publicKey, { machine }).valid, true);
});

test('الانتهاء بالتاريخ', () => {
  const license = createLicense({ machine, expires: '2026-06-30' }, keys.privateKey);
  const before = verifyLicense(license, keys.publicKey, { machine, now: new Date('2026-06-01T10:00:00Z') });
  const after = verifyLicense(license, keys.publicKey, { machine, now: new Date('2026-07-01T10:00:00Z') });
  assert.strictEqual(before.valid, true);
  assert.strictEqual(after.valid, false);
  assert.match(after.reason, /انتهت/);
});

test('ترخيص بايظ أو فاضي', () => {
  assert.strictEqual(verifyLicense('', keys.publicKey, { machine }).valid, false);
  assert.strictEqual(verifyLicense('abc', keys.publicKey, { machine }).valid, false);
  assert.strictEqual(verifyLicense('a.b.c', keys.publicKey, { machine }).valid, false);
});

test('رفض كود جهاز قصير', () => {
  assert.throws(() => createLicense({ machine: '12' }, keys.privateKey), TypeError);
});
