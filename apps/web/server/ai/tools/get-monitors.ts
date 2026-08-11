import { kuma_db } from '../../db/kuma-db';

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