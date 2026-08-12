import { tool } from 'ai';
import { z } from 'zod';
import { getMonitorDetail, getMonitorsTree, searchMonitorByName } from './tools/monitors';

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

// Small on purpose — keeps the model's context small, and doubles as an
// ambiguity signal (see possibly_truncated below).
const AI_TOOL_SEARCH_LIMIT = 5;

export const search_monitor_by_name = tool({
	description: `Mencari SATU monitor/gedung spesifik berdasarkan nama yang disebutkan pengguna (misalnya "Perpustakaan Kampus 1" atau "LMS"), dan mengembalikan monitor_id yang cocok.

KAPAN DIGUNAKAN:
- Pengguna menyebut nama gedung/lokasi/layanan SPESIFIK, biasanya pada pertanyaan lanjutan tanpa memanggil get_monitors di giliran ini.
- Contoh: "Coba cek detail Gedung Perpustakaan Kampus 1"

KAPAN TIDAK DIGUNAKAN — gunakan get_monitors sebagai gantinya:
- Pertanyaan tentang status/jumlah/agregat suatu GRUP atau KAMPUS secara keseluruhan (misalnya "ada berapa yang down di Kampus 3?"). Tool ini hanya mencocokkan teks nama/deskripsi, TIDAK menelusuri hierarki grup, sehingga hasilnya bisa tidak lengkap untuk pertanyaan agregat.

Jika hasil pencarian mengembalikan tepat ${AI_TOOL_SEARCH_LIMIT} hasil (possibly_truncated: true), kemungkinan ada lebih banyak monitor yang cocok dan query terlalu umum. Jangan langsung memilih salah satu — tanyakan pengguna untuk menyebutkan gedung/lokasi lebih spesifik.
Jika hasil kosong, sampaikan bahwa monitor dengan nama tersebut tidak ditemukan.
Setelah mendapatkan monitor_id yang tepat, gunakan get_monitor_detail untuk mengambil detail statusnya.`,
	inputSchema: z.object({
		query: z.string().describe('Nama gedung, lokasi, atau layanan yang ingin dicari, sesuai penyebutan pengguna.'),
	}),
	execute: async ({ query }) => {
		const results = await searchMonitorByName(query, AI_TOOL_SEARCH_LIMIT);
		return {
			results,
			possibly_truncated: results.length === AI_TOOL_SEARCH_LIMIT,
		};
	},
});

export const get_monitor_detail = tool({
	description: `Mengambil detail konfigurasi dan status terkini SATU monitor spesifik berdasarkan monitor_id.

WAJIB memiliki monitor_id yang valid sebelum memanggil tool ini — dapatkan dari hasil search_monitor_by_name atau dari get_monitors di giliran (turn) yang sama. Jangan pernah menebak atau mengarang monitor_id.

Hasil mencakup: nama, tipe, target (hostname/url), interval pengecekan, status terkini (is_up), waktu pengecekan terakhir, waktu respons (ms), dan pesan terakhir dari sistem monitoring.
Gunakan tool ini saat pengguna meminta detail/informasi lebih dalam tentang satu gedung/perangkat/layanan spesifik yang sudah teridentifikasi, misalnya "kapan terakhir dicek?", "berapa waktu responnya?", atau "apa pesan errornya?".

Jika monitor_id tidak ditemukan (hasil null), sampaikan kepada pengguna bahwa monitor tersebut tidak ditemukan — jangan mengarang data.`,
	inputSchema: z.object({
		monitor_id: z.number().describe('ID monitor yang valid, didapat dari search_monitor_by_name atau get_monitors.'),
	}),
	execute: async ({ monitor_id }) => {
		const detail = await getMonitorDetail(monitor_id);
		return detail ?? { error: 'Monitor tidak ditemukan untuk monitor_id tersebut.' };
	},
});