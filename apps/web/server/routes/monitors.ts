import { Elysia, t } from 'elysia';
import { kuma_db } from '../db/kuma-db';
import { getMonitorDetail, getMonitorsTree, searchMonitorByName } from '~/ai/tools/monitors';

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
	})
	// Search monitors by name/description — resolves a typed name to monitor_id(s)
	.get('/search', async ({ query }) => {
		const { q, limit } = query;
		const results = await searchMonitorByName(q, limit ? parseInt(limit, 10) : undefined);
		return {
			status: 'success',
			data: results
		};
	}, {
		query: t.Object({
			q: t.String({ minLength: 1 }),
			limit: t.Optional(t.String()),
		}),
	})
	// Get a monitor details
	.get('/:monitorId', async ({ params }) => {
		const { monitorId: id } = params;
		const detail = await getMonitorDetail(Number(id));
		return {
			status: 'success',
			data: detail
		};
	}, {
		params: t.Object({
			monitorId: t.String(),
		}),
	});