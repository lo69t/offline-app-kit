/* التنشيط بدون إنترنت: ترخيص موقّع بمفتاح خاص، والبرنامج بيتأكد منه بمفتاح عام.
 * لا اتصال بأي سيرفر، ولا قاعدة بيانات، ولا حساب على الإنترنت.
 *
 * الترخيص نص واحد على شكل: <payload>.<signature>
 * payload: JSON بترميز base64url فيه كود الجهاز وتاريخ الانتهاء واسم العميل.
 * signature: توقيع Ed25519 على نفس الـ payload، بيتأكد منه البرنامج بالمفتاح العام.
 */
'use strict';

const crypto = require('node:crypto');
const os = require('node:os');

function base64url(buffer) {
  return Buffer.from(buffer).toString('base64url');
}

/** كود الجهاز: بصمة ثابتة نسبيًا من اسم الجهاز ونظام التشغيل والمعالج. */
function machineCode() {
  const parts = [
    os.hostname(),
    os.platform(),
    os.arch(),
    (os.cpus()[0] || {}).model || ''
  ].join('|');
  return crypto.createHash('sha256').update(parts).digest('hex').slice(0, 16).toUpperCase();
}

/** يطلع زوج مفاتيح للمطوّر. المفتاح الخاص يفضل معاك، والعام بيتحط في البرنامج. */
function generateKeyPair() {
  const { publicKey, privateKey } = crypto.generateKeyPairSync('ed25519');
  return {
    publicKey: publicKey.export({ type: 'spki', format: 'pem' }).toString(),
    privateKey: privateKey.export({ type: 'pkcs8', format: 'pem' }).toString()
  };
}

/**
 * إصدار ترخيص لجهاز معيّن.
 * @param {{machine: string, customer?: string, expires?: string}} payload كود الجهاز، وتاريخ انتهاء اختياري YYYY-MM-DD
 * @param {string} privateKey مفتاحك الخاص PEM
 */
function createLicense(payload, privateKey) {
  const rawMachine = payload && typeof payload.machine === 'string' ? payload.machine.toUpperCase() : '';
  if (rawMachine !== 'ANY' && rawMachine.length < 6) {
    throw new TypeError('كود الجهاز مطلوب');
  }
  const body = {
    v: 1,
    machine: rawMachine,
    customer: payload.customer || '',
    issued: new Date().toISOString().slice(0, 10),
    expires: payload.expires || null
  };
  const encoded = base64url(JSON.stringify(body));
  const signature = crypto.sign(null, Buffer.from(encoded), privateKey);
  return encoded + '.' + base64url(signature);
}

/**
 * التحقق من الترخيص على الجهاز الحالي.
 * @returns {{valid: boolean, reason?: string, payload?: object}}
 */
function verifyLicense(license, publicKey, options) {
  options = options || {};
  const now = options.now || new Date();
  const machine = options.machine || machineCode();

  if (typeof license !== 'string' || license.split('.').length !== 2) {
    return { valid: false, reason: 'صيغة الترخيص غير صحيحة' };
  }
  const [encoded, signatureText] = license.split('.');

  let ok = false;
  try {
    ok = crypto.verify(null, Buffer.from(encoded), publicKey, Buffer.from(signatureText, 'base64url'));
  } catch (error) {
    return { valid: false, reason: 'تعذر قراءة التوقيع' };
  }
  if (!ok) return { valid: false, reason: 'التوقيع غير صحيح، الترخيص متعدّل أو مش من عندنا' };

  let payload;
  try {
    payload = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8'));
  } catch (error) {
    return { valid: false, reason: 'محتوى الترخيص غير مقروء' };
  }

  if (payload.machine !== 'ANY' && payload.machine !== machine.toUpperCase()) {
    return { valid: false, reason: 'الترخيص مش للجهاز ده', payload };
  }
  if (payload.expires) {
    const end = new Date(payload.expires + 'T23:59:59Z');
    if (Number.isNaN(end.getTime())) return { valid: false, reason: 'تاريخ الانتهاء غير صالح', payload };
    if (now > end) return { valid: false, reason: 'انتهت صلاحية الترخيص', payload };
  }
  return { valid: true, payload };
}

module.exports = { machineCode, generateKeyPair, createLicense, verifyLicense };
