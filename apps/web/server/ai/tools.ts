import { tool } from 'ai';
import { z } from 'zod';
import { getMonitorsTree } from './tools/get-monitors';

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