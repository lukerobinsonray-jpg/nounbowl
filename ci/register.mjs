// Makes sure Apple knows the app's ID before the first upload. Uses only Node's own tools.
import crypto from 'node:crypto'; import fs from 'node:fs';
const {ASC_KEY_ID, ASC_ISSUER_ID, KEY_FILE} = process.env, ID = 'com.lukerobinsonray.nounbowl', b64 = o => Buffer.from(typeof o === 'string' ? o : JSON.stringify(o)).toString('base64url');
const now = Math.floor(Date.now() / 1000), head = b64({alg: 'ES256', kid: ASC_KEY_ID, typ: 'JWT'}) + '.' + b64({iss: ASC_ISSUER_ID, iat: now, exp: now + 900, aud: 'appstoreconnect-v1'});
const jwt = head + '.' + crypto.sign('sha256', Buffer.from(head), {key: fs.readFileSync(KEY_FILE), dsaEncoding: 'ieee-p1363'}).toString('base64url');
const api = async (path, body) => { const r = await fetch('https://api.appstoreconnect.apple.com/v1/' + path, {method: body ? 'POST' : 'GET', headers: {authorization: 'Bearer ' + jwt, 'content-type': 'application/json'}, body: body && JSON.stringify(body)}); const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error(`Apple said ${r.status}: ${j.errors?.map(e => e.detail).join('; ')}`); return j; };
const have = (await api(`bundleIds?filter[identifier]=${ID}`)).data.some(b => b.attributes.identifier === ID);
if (!have) await api('bundleIds', {data: {type: 'bundleIds', attributes: {identifier: ID, name: 'Noun Bowl', platform: 'IOS'}}});
console.log(have ? 'App ID already registered.' : 'App ID registered with Apple.');
const app = (await api(`apps?filter[bundleId]=${ID}`)).data[0];
if (!app) { console.log('::error::Apple is ready, but the app page does not exist yet. In App Store Connect tap Apps, then +, then New App, and pick com.lukerobinsonray.nounbowl. Then run this again.'); process.exit(1); }
console.log(`Found "${app.attributes.name}" in App Store Connect.`);
