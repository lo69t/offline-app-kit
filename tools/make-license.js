/* أدوات المطوّر: توليد المفاتيح وإصدار الترخيص.
 *
 *   node tools/make-license.js keygen
 *       يطلع private-key.pem و public-key.pem، ويطبع المفتاح العام
 *       اللي هتحطه في lib/public-key.js.
 *
 *   node tools/make-license.js machine
 *       يطبع كود الجهاز الحالي (بيتعمل على جهاز العميل).
 *
 *   node tools/make-license.js --machine A1B2C3D4E5F60718 --customer "صيدلية النور" --expires 2027-12-31
 *       يطبع الترخيص نص واحد، وده اللي بتسلّمه للعميل.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { machineCode, generateKeyPair, createLicense } = require('../lib/activation.js');

const command = process.argv[2];

if (command === 'keygen') {
  const pair = generateKeyPair();
  const dir = process.cwd();
  fs.writeFileSync(path.join(dir, 'private-key.pem'), pair.privateKey, { mode: 0o600 });
  fs.writeFileSync(path.join(dir, 'public-key.pem'), pair.publicKey);
  console.log('اتعملوا: private-key.pem (خليه معاك ومتنشرش) و public-key.pem');
  console.log('\nحط المحتوى ده في lib/public-key.js:\n');
  console.log("module.exports = `" + pair.publicKey.trim() + "`;");
} else if (command === 'machine') {
  console.log(machineCode());
} else {
  const args = process.argv.slice(2);
  const options = {};
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--machine') options.machine = args[++i];
    else if (args[i] === '--customer') options.customer = args[++i];
    else if (args[i] === '--expires') options.expires = args[++i];
    else if (args[i] === '--key') options.keyFile = args[++i];
  }
  if (!options.machine) {
    console.log('الاستخدام: node tools/make-license.js --machine <كود الجهاز> [--customer الاسم] [--expires YYYY-MM-DD] [--key private-key.pem]');
    process.exit(1);
  }
  const keyFile = options.keyFile || 'private-key.pem';
  const privateKey = fs.readFileSync(keyFile, 'utf8');
  const license = createLicense(options, privateKey);
  console.log(license);
}
