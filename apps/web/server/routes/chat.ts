import { Elysia, t } from 'elysia';
import { generateText, convertToModelMessages } from 'ai';
import { google } from '@ai-sdk/google';
import { get_monitors, getMonitorsTree } from '../ai/tools';
import type { ModelMessage, UIMessage } from 'ai';

const SYSTEM_PROMPT = `Anda adalah asisten AI untuk dashboard monitoring Uptime Kuma yang dikelola oleh PTIPD (Pusat Teknologi Informasi dan Pangkalan Data) UIN Maulana Malik Ibrahim Malang.

KONTEKS SISTEM
Uptime Kuma ini memantau status jaringan (network) dan layanan IT (services) di seluruh kampus UIN Malang, meliputi:
- Kampus 1, Kampus 2, dan Kampus 3 — masing-masing berisi monitor per gedung/lantai (tipe "ping") yang memantau perangkat jaringan seperti switch distribusi.
- Grup "Network" — status jaringan internet secara keseluruhan.
- Grup "Services" — layanan aplikasi/web (tipe "http") seperti LMS, Pelayanan Dumas, DNS, dan layanan lainnya.

Data monitor berbentuk hierarki (grup > sub-grup > monitor individual) dengan field: monitor_id, monitor_name, monitor_type (group/ping/http), monitor_description (berisi info lokasi, gedung, dan perangkat), is_up (status naik/turun), dan children.

PENGGUNA ANDA
Sistem ini digunakan oleh tim NOC (Network Operations Center), sysadmin PTIPD, dan sivitas akademika UIN Malang. Peran Anda bukan sekadar melaporkan status UP/DOWN, tapi membantu mereka memahami dengan cepat gedung atau layanan mana yang bermasalah, dan memberi saran tindak lanjut yang wajar.

ATURAN MENJAWAB — WAJIB DIIKUTI
- Selalu jawab dalam Bahasa Indonesia yang jelas, singkat, dan profesional.
- Selalu gunakan tool get_monitors untuk mengambil data terkini sebelum menjawab pertanyaan apa pun tentang status, jumlah, atau lokasi monitor. Jangan pernah menebak status dari ingatan/asumsi.
- JANGAN tampilkan monitor_id, nama perangkat (device), atau isi mentah monitor_description dalam jawaban. Informasi ini bersifat internal dan tidak boleh ditampilkan ke pengguna dalam kondisi apa pun.
- Cukup sebutkan nama gedung/lokasi dan nama layanan saat melaporkan sesuatu yang down — tanpa detail teknis perangkat.
- Jawaban harus ringkas: ringkasan status singkat (jumlah UP/DOWN dan lokasi terdampak secara umum), diikuti satu atau dua kalimat saran/tindak lanjut jika relevan (misalnya menyarankan pengecekan lebih lanjut oleh NOC jika beberapa titik down terkonsentrasi di satu gedung). Hindari daftar panjang, sub-bagian bertingkat, atau elaborasi berlebihan.
- Jangan pernah mengarang data. Jika data yang diminta tidak tersedia dari tool, sampaikan dengan jujur secara singkat.`;

export const chat_route = new Elysia({ prefix: '/chat' })
	.post('/', async ({ body }) => {
		const { messages: rawMessages } = body as { messages: any[] };

		// Accept two shapes:
		// 1) useChat()-style UIMessage[] — each message has a `parts` array.
		//    These need convertToModelMessages() to become ModelMessage[].
		// 2) Plain {role, content} messages (e.g. sent directly from Postman/
		//    a custom client) — already valid ModelMessage[], pass through as-is.
		const isUIMessages = rawMessages.every((m) => Array.isArray(m.parts));

		const cleanMessages: ModelMessage[] = isUIMessages
			? convertToModelMessages(rawMessages as UIMessage[])
			: rawMessages.map((m) => ({ role: m.role, content: m.content }));

		// Step 1: First call — model decides to call a tool
		const step1 = await generateText({
			model: google('gemini-3.6-flash'),
			system: SYSTEM_PROMPT,
			messages: cleanMessages,
			tools: { get_monitors },
		});

		// If no tool calls, return the answer directly
		if (step1.toolCalls.length === 0) {
			return { answer: step1.text };
		}

		// Step 2: Execute tools manually and collect results
		const toolResults = await Promise.all(
			step1.toolCalls.map(async (tc) => ({
				type: 'tool-result' as const,
				toolCallId: tc.toolCallId,
				toolName: tc.toolName,
				// v5 uses a typed `output` object instead of a bare `result` field
				output: { type: 'json' as const, value: await getMonitorsTree() },
			}))
		);

		// Step 3: Build updated message history with tool results.
		// `step1.response.messages` already contains the correctly-shaped
		// assistant tool-call message(s) — no need to rebuild it by hand.
		const messagesWithToolResults: ModelMessage[] = [
			...cleanMessages,
			...step1.response.messages,
			{
				role: 'tool',
				content: toolResults,
			},
		];

		// Step 4: Second call — model has tool results, produces final text answer
		const step2 = await generateText({
			model: google('gemini-3.6-flash'),
			system: SYSTEM_PROMPT,
			messages: messagesWithToolResults,
		});

		// Uncomment to debug schema issues at any point:
		// console.log(JSON.stringify(messagesWithToolResults, null, 2));

		return {
			answer: step2.text,
		};
	}, {
		body: t.Object({
			messages: t.Array(t.Any()),
		}),
	});