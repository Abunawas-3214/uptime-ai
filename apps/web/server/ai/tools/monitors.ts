import { kuma_db } from '~/db/kuma-db';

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

/**
 * Resolves a user-typed name/location (e.g. "Perpustakaan Kampus 1") into
 * candidate monitor rows. Used before get_monitor_detail, since the model
 * never knows raw monitor_id values on its own.
 *
 * Only returns safe, non-sensitive columns — never SELECT * on `monitor`,
 * since that table holds auth secrets (basic_auth_pass, bearer_token, etc).
 */
export async function searchMonitorByName(query: string, limit?: number) {
    const likeQuery = `%${query}%`;

    const params: (string | number)[] = [likeQuery, likeQuery];

    let sql = `
		SELECT
			m.id,
			m.name,
			m.type,
			m.description,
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
			AND (m.name LIKE ? OR m.description LIKE ?)
	`;

    // Only append LIMIT when explicitly requested — omit it to return
    // every match. Callers decide their own default (the AI tool passes
    // a small one to keep model context small; the /search API route
    // can leave it out to inspect the full result set).
    if (limit !== undefined) {
        sql += ' LIMIT ?';
        params.push(limit);
    }

    const [rows] = await kuma_db.query(sql, params);

    const monitors = rows as any[];

    return monitors.map((item) => ({
        monitor_id: item.id,
        monitor_name: item.name,
        monitor_type: item.type,
        monitor_description: item.description ?? null,
        is_up: item.heartbeat_status === 1,
    }));
}

/**
 * Returns config + current live status for ONE specific monitor, given a
 * monitor_id already resolved via searchMonitorByName or get_monitors.
 *
 * Only safe, non-sensitive columns are selected from `monitor` — never
 * SELECT * (that table holds basic_auth_pass, bearer_token, database
 * connection strings, etc). Do not add columns here without checking
 * whether they're safe to expose to the model/end user.
 */
export async function getMonitorDetail(monitorId: number) {
    const [rows] = await kuma_db.query(
        `
		SELECT
			m.id,
			m.name,
			m.type,
			m.hostname,
			m.url,
			m.interval,
			m.description,
			m.active,
			h.status AS last_status,
			h.time AS last_check_time,
			h.ping AS last_response_ms,
			h.msg AS last_message
		FROM monitor m
		LEFT JOIN heartbeat h
			ON h.id = (
				SELECT id FROM heartbeat
				WHERE monitor_id = m.id
				ORDER BY time DESC
				LIMIT 1
			)
		WHERE m.id = ?
		LIMIT 1
		`,
        [monitorId]
    );

    const monitors = rows as any[];

    if (monitors.length === 0) {
        return null;
    }

    const item = monitors[0];

    return {
        monitor_id: item.id,
        monitor_name: item.name,
        monitor_type: item.type,
        monitor_target: item.hostname ?? item.url ?? null,
        check_interval_seconds: item.interval,
        monitor_description: item.description ?? null,
        active: item.active === 1,
        // heartbeat status: 1 = up, 0 = down, null = no heartbeat data yet
        is_up: item.last_status === 1,
        // mysql2 returns TIMESTAMP columns as JS Date objects, not strings.
        // Convert to ISO string here — a raw Date object isn't valid JSON
        // and gets rejected when this result is fed back to the model as
        // a tool-result on the next step.
        last_check_time: item.last_check_time ? new Date(item.last_check_time).toISOString() : null,
        last_response_ms: item.last_response_ms ?? null,
        last_message: item.last_message ?? null,
    };
}