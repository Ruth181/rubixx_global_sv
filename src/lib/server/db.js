import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { env } from '$env/dynamic/private';
import { services as defaultServices } from '$lib/config.js';

const DIR = path.resolve(env.DATA_DIR || 'data');
export const uploadsDir = path.join(DIR, 'uploads');
const FILE = path.join(DIR, 'projects.json');
fs.mkdirSync(uploadsDir, { recursive: true });

export const list = () => { try { return JSON.parse(fs.readFileSync(FILE, 'utf8')); } catch { return []; } };
const save = (a) => fs.writeFileSync(FILE, JSON.stringify(a, null, 2));

const EXT = { 'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp' };

export async function add({ title, category, location, description, date }, file) {
  const ext = EXT[file.type];
  if (!ext) throw new Error('Use a JPG, PNG or WebP image.');
  if (file.size > 10 * 1024 * 1024) throw new Error('Image is over 10 MB.');
  const id = crypto.randomUUID();
  const image = id + ext;
  fs.writeFileSync(path.join(uploadsDir, image), Buffer.from(await file.arrayBuffer()));
  const a = list();
  a.unshift({ id, title, category, location, description, date, image });
  save(a);
}

export function remove(id) {
  const a = list();
  const p = a.find((x) => x.id === id);
  if (!p) return;
  fs.rmSync(path.join(uploadsDir, p.image), { force: true });
  save(a.filter((x) => x.id !== id));
}

// ---- Services (data/services.json, seeded from config.js the first time) ----
const SFILE = path.join(DIR, 'services.json');
const saveServices = (a) => fs.writeFileSync(SFILE, JSON.stringify(a, null, 2));

export function listServices() {
  if (!fs.existsSync(SFILE)) {
    const seed = defaultServices.map((s) => ({ id: crypto.randomUUID(), ...s }));
    saveServices(seed);
    return seed;
  }
  return JSON.parse(fs.readFileSync(SFILE, 'utf8'));
}
export function addService({ title, text }) {
  const a = listServices();
  a.push({ id: crypto.randomUUID(), title, text });
  saveServices(a);
}
export function updateService(id, { title, text }) {
  saveServices(listServices().map((s) => (s.id === id ? { ...s, title, text } : s)));
}
export function removeService(id) {
  saveServices(listServices().filter((s) => s.id !== id));
}
