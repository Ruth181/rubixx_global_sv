import { json } from '@sveltejs/kit';
import { listServices } from '$lib/server/db.js';
export const GET = () => json(listServices());
