import { fail } from '@sveltejs/kit';
import { isAdmin, password, token } from '$lib/server/auth.js';
import { list, add, remove, listServices, addService, updateService, removeService } from '$lib/server/db.js';

const ok = (scope, success) => ({ scope, success });
const bad = (scope, error, code = 400) => fail(code, { scope, error });
const LOGIN_AGAIN = 'Please log in again.';

export const load = ({ cookies }) => {
  const admin = isAdmin(cookies);
  return { ok: admin, projects: admin ? list() : [], services: admin ? listServices() : [] };
};

export const actions = {
  login: async ({ request, cookies }) => {
    const pw = (await request.formData()).get('password');
    if (pw !== password()) return bad('login', 'Wrong password. Try again.', 401);
    cookies.set('rx_admin', token(), { path: '/', httpOnly: true, sameSite: 'lax', maxAge: 60 * 60 * 24 * 7 });
  },
  logout: ({ cookies }) => { cookies.delete('rx_admin', { path: '/' }); },

  add: async ({ request, cookies }) => {
    if (!isAdmin(cookies)) return bad('work', LOGIN_AGAIN, 401);
    const fd = await request.formData();
    const file = fd.get('image');
    const f = (k) => String(fd.get(k) || '').trim();
    if (!f('title') || !(file instanceof File) || !file.size) return bad('work', 'Add a title and a photo.');
    try {
      await add({ title: f('title'), category: f('category'), location: f('location'), description: f('description'), date: f('date') }, file);
    } catch (e) {
      return bad('work', e.message);
    }
    return ok('work', 'Installation published.');
  },
  remove: async ({ request, cookies }) => {
    if (!isAdmin(cookies)) return bad('work', LOGIN_AGAIN, 401);
    remove(String((await request.formData()).get('id')));
    return ok('work', 'Installation deleted.');
  },

  serviceAdd: async ({ request, cookies }) => {
    if (!isAdmin(cookies)) return bad('service', LOGIN_AGAIN, 401);
    const fd = await request.formData();
    const title = String(fd.get('title') || '').trim();
    if (!title) return bad('service', 'A service needs a title.');
    addService({ title, text: String(fd.get('text') || '').trim() });
    return ok('service', 'Service added.');
  },
  serviceUpdate: async ({ request, cookies }) => {
    if (!isAdmin(cookies)) return bad('service', LOGIN_AGAIN, 401);
    const fd = await request.formData();
    const title = String(fd.get('title') || '').trim();
    if (!title) return bad('service', 'A service needs a title.');
    updateService(String(fd.get('id')), { title, text: String(fd.get('text') || '').trim() });
    return ok('service', 'Service updated.');
  },
  serviceRemove: async ({ request, cookies }) => {
    if (!isAdmin(cookies)) return bad('service', LOGIN_AGAIN, 401);
    removeService(String((await request.formData()).get('id')));
    return ok('service', 'Service deleted.');
  }
};
