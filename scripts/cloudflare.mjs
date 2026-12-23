// Static assets bypass the Worker, so give them the same security headers.
// The Worker replaces the policy on the room document only.
import { writeFile } from 'node:fs/promises';
import config from '../vercel.json' with { type: 'json' };
const headers = config.headers[0].headers.map(({ key, value }) => '  ' + key + ': ' + value);
await writeFile('dist/_headers', ['/*', ...headers, ''].join('\n'));
