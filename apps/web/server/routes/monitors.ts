import { Elysia } from 'elysia';
import { kuma_db } from '../db/kuma-db';
import { getMonitorsTree } from '../ai/tools';

export const monitors_route = new Elysia({ prefix: '/monitors' })
	// DB connectivity check
	.get('/ping', async () => {
		const start = Date.now();
		try {
			await kuma_db.query('SELECT 1');
			return {
				status: 'ok',
				message: 'Database connection successful',
				latency_ms: Date.now() - start,
			};
		} catch (err: any) {
			return {
				status: 'error',
				message: 'Database connection failed',
				error: err?.message ?? String(err),
				latency_ms: Date.now() - start,
			};
		}
	})
	// Main monitors endpoint — returns all active monitors in a hierarchy tree
	.get('/', async () => {
		const tree = await getMonitorsTree();
		return {
			status: 'success',
			data: tree
		};
	});