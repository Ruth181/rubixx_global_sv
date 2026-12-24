import fs from 'node:fs';
import path from 'node:path';
import { error } from '@sveltejs/kit';
import { uploadsDir } from '$lib/server/db.js';
const TYPES = { '.jpg': 'image/jpeg', '.png': 'image/png', '.webp': 'image/webp' };
export function GET({ params }) {
  const file = path.join(uploadsDir, path.basename(params.file));
  if (!fs.existsSync(file)) error(404, 'Not found');
  return new Response(fs.readFileSync(file), {
    headers: { 'content-type': TYPES[path.extname(file)] || 'application/octet-stream', 'cache-control': 'public, max-age=31536000, immutable' }
  });
}
