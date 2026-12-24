import crypto from 'node:crypto';
import { env } from '$env/dynamic/private';
export const password = () => env.ADMIN_PASSWORD || 'admin123';
export const token = () =>
  crypto.createHmac('sha256', env.SESSION_SECRET || 'dev-secret').update(password()).digest('hex');
export const isAdmin = (cookies) => cookies.get('rx_admin') === token();
