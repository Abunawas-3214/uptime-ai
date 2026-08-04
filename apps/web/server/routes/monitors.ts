import { Elysia } from 'elysia';
import { kuma_db } from '../db/kuma-db';

export const monitors_route = new Elysia({ prefix: '/monitors' })
	.get('/', async () => {
		// 1. Fetch raw monitors from the Uptime Kuma MySQL Database
		const [rows] = await kuma_db.query(
			`SELECT id, name, type, status, parent FROM monitor WHERE active = 1`
		);

		const monitors = rows as any[];
		const tree: any[] = [];
		const lookup: Record<number, any> = {};

		// 2. First pass: Initialize items using strict snake_case formatting
		for (const item of monitors) {
			lookup[item.id] = {
				monitor_id: item.id,
				monitor_name: item.name,
				monitor_type: item.type,
				is_active: item.status === 1,
				children: []
			};
		}

		// 3. Second pass: Assemble the hierarchy
		for (const item of monitors) {
			if (item.parent && lookup[item.parent]) {
				lookup[item.parent].children.push(lookup[item.id]);
			} else {
				tree.push(lookup[item.id]);
			}
		}

		// 4. Return the structured response
		return {
			status: 'success',
			data: tree
		};
	});