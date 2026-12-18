// The pre-launch site ships as a Vite build. Set its offline contact
// until the upstream website includes the support address itself.
const fs = require('node:fs');
const path = require('node:path');
const { createHash } = require('node:crypto');
const root = path.resolve('build/charging');
const index = path.join(root, 'index.html');
const html = fs.readFileSync(index, 'utf8');
const entry = html.match(/src="\/charging\/assets\/(index-[\w-]+\.js)"/);
if (!entry) throw new Error('Check WattBuddy entry point before publishing');
const file = path.join(root, 'assets', entry[1]);
const js = fs.readFileSync(file, 'utf8');
const email = 'wattbuddy@itani.dev';
if (!js.includes(email)) {
  const marker = 'supportEmail:null';
  if (js.split(marker).length !== 2 || !js.includes('mailto:')) {
    throw new Error('Check WattBuddy support settings before publishing');
  }
  const updated = js.replace(marker, 'supportEmail:' + JSON.stringify(email));
  const hash = createHash('sha256').update(updated).digest('hex').slice(0, 16);
  const name = 'index-' + hash + '.js';
  fs.writeFileSync(path.join(root, 'assets', name), updated);
  fs.writeFileSync(index, html.replaceAll(entry[1], name));
  fs.unlinkSync(file);
}
