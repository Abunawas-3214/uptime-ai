import { tool } from 'ai';
import { z } from 'zod';
import { kuma_db } from '../db/kuma-db';

export async function getMonitorsTree() {
	const [rows] = await kuma_db.query(`
		SELECT
			m.id,
			m.name,
			m.type,
			m.description,
			m.active,
			m.parent,
			h.status AS heartbeat_status
		FROM monitor m
		LEFT JOIN heartbeat h
			ON h.id = (
				SELECT id FROM heartbeat
				WHERE monitor_id = m.id
				ORDER BY time DESC
				LIMIT 1
			)
		WHERE m.active = 1
	`);

	const monitors = rows as any[];
	const tree: any[] = [];
	const lookup: Record<number, any> = {};

	// First pass: Initialize items
	for (const item of monitors) {
		lookup[item.id] = {
			monitor_id: item.id,
			monitor_name: item.name,
			monitor_type: item.type,
			monitor_description: item.description ?? null,
			// heartbeat status: 1 = up, 0 = down, null = no data yet
			is_up: item.heartbeat_status === 1,
			children: []
		};
	}

	// Second pass: Assemble the hierarchy
	for (const item of monitors) {
		if (item.parent && lookup[item.parent]) {
			lookup[item.parent].children.push(lookup[item.id]);
		} else {
			tree.push(lookup[item.id]);
		}
	}

	return tree;
}

export const get_monitors = tool({
	description: `Mengambil data status terkini seluruh monitor jaringan dan layanan IT UIN Malang dari Uptime Kuma.
Data dikembalikan dalam struktur hierarki: grup (contoh: "Network", "Kampus 1", "Kampus 2", "Kampus 3", "Services") yang berisi sub-monitor di dalamnya.
Setiap monitor punya monitor_type: "group" (kumpulan/kategori monitor), "ping" (perangkat jaringan seperti switch per gedung/lantai), atau "http" (layanan web/aplikasi seperti LMS, DNS, Pelayanan Dumas).
Setiap monitor punya is_up (true = UP, false = DOWN) dan monitor_description yang berisi info lokasi, gedung, dan nama perangkat (khususnya untuk monitor tipe ping).
Gunakan tool ini setiap kali pengguna bertanya tentang status jaringan/layanan, jumlah monitor, gedung/lokasi yang bermasalah, atau ketersediaan layanan IT tertentu.`,
	inputSchema: z.object({}),
	execute: async () => {
		const data = await getMonitorsTree();
		return data;
	},
});