import { Elysia, t } from 'elysia';
import { generateText, convertToModelMessages } from 'ai';
import { google } from '@ai-sdk/google';
import { get_monitors, search_monitor_by_name, get_monitor_detail } from '../ai/tools';
import type { ModelMessage, UIMessage } from 'ai';

// Registry of every tool the model can call.
const tools = { get_monitors, search_monitor_by_name, get_monitor_detail };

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
- Jangan pernah menebak status atau monitor_id dari ingatan/asumsi — selalu ambil data melalui tool.
- Untuk pertanyaan tentang status/jumlah/agregat suatu GRUP, KAMPUS, atau keseluruhan sistem (misalnya "ada berapa yang down?", "status Kampus 3 gimana?"), gunakan get_monitors.
- Untuk pertanyaan tentang SATU gedung/perangkat/layanan spesifik yang disebut namanya (misalnya "cek detail Perpustakaan Kampus 1", "kapan LMS terakhir dicek?"), gunakan search_monitor_by_name untuk mendapatkan monitor_id, lalu get_monitor_detail untuk mengambil detailnya. Jangan gunakan search_monitor_by_name untuk pertanyaan agregat/grup — hasilnya bisa tidak lengkap.
- Jika search_monitor_by_name mengembalikan possibly_truncated: true, ATAU mengembalikan lebih dari satu hasil yang jelas berbeda gedungnya, jangan langsung memilih salah satu — tanyakan pengguna untuk menyebutkan lokasi lebih spesifik.
- JANGAN tampilkan monitor_id, nama perangkat (device), atau isi mentah monitor_description dalam jawaban. Informasi ini bersifat internal dan tidak boleh ditampilkan ke pengguna dalam kondisi apa pun.
- Cukup sebutkan nama gedung/lokasi dan nama layanan saat melaporkan sesuatu yang down — tanpa detail teknis perangkat.
- Jawaban harus ringkas: ringkasan status singkat, diikuti satu atau dua kalimat saran/tindak lanjut jika relevan. Hindari daftar panjang, sub-bagian bertingkat, atau elaborasi berlebihan.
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

		// Working message history. We build on this manually, one AI "step"
		// at a time, so you can see exactly what happens on each round —
		// instead of letting the SDK's built-in multi-step loop hide it.
		let workingMessages: ModelMessage[] = [...cleanMessages];

		const MAX_STEPS = 5; // safety cap so a confused model can't loop forever
		let finalText = '';

		for (let step = 1; step <= MAX_STEPS; step++) {
			console.log(`--- Step ${step}: calling the model ---`);

			const stepResult = await generateText({
				model: google('gemini-3.5-flash-lite'),
				system: SYSTEM_PROMPT,
				messages: workingMessages,
				tools,
			});

			// No tool calls this round -> model has a final answer, we're done.
			if (stepResult.toolCalls.length === 0) {
				finalText = stepResult.text;
				break;
			}

			console.log(
				`Step ${step}: model wants to call ->`,
				stepResult.toolCalls.map((tc) => tc.toolName)
			);
			// Log the actual parameters for each call, e.g. which query
			// search_monitor_by_name used, or which monitor_id get_monitor_detail
			// was given — makes it obvious what the model chose, not just that
			// it chose something.
			for (const tc of stepResult.toolCalls) {
				console.log(`  -> ${tc.toolName}(${JSON.stringify(tc.input)})`);
			}

			// Execute every tool call this round, matching each one to its
			// registered function by toolName (instead of always calling one
			// hardcoded function, which was the original bug).
			const toolResults = await Promise.all(
				stepResult.toolCalls.map(async (tc) => {
					const matchedTool = tools[tc.toolName as keyof typeof tools];

					const output = matchedTool
						? await matchedTool.execute(
							tc.input as any,
							// The SDK's ToolExecutionOptions type requires a `context`
							// field even though none of our tools use it — this cast
							// just satisfies the compiler, it doesn't change behavior.
							{ toolCallId: tc.toolCallId, messages: workingMessages, context: undefined } as any
						)
						: { error: `Tool tidak dikenal: ${tc.toolName}` };

					return {
						type: 'tool-result' as const,
						toolCallId: tc.toolCallId,
						toolName: tc.toolName,
						output: { type: 'json' as const, value: output },
					};
				})
			);

			// Append this round's assistant tool-call message + tool results
			// to the working history, then loop again so the model can react
			// to them — including calling ANOTHER tool (e.g. get_monitor_detail
			// right after search_monitor_by_name resolves an id).
			workingMessages = [
				...workingMessages,
				...stepResult.response.messages,
				{
					role: 'tool',
					// The SDK's ToolResultPart union type is stricter than what TS
					// can cleanly infer here, since each tool in `tools` returns a
					// different result shape from the map() above. The runtime
					// shape is correct (type/toolCallId/toolName/output) — this
					// cast just skips a compiler fight over that union, it isn't
					// hiding a real bug.
					content: toolResults as any,
				},
			];
		}

		if (!finalText) {
			finalText =
				'Maaf, saya belum bisa menyelesaikan permintaan ini dalam beberapa langkah. Coba pertanyaan yang lebih spesifik.';
		}

		return {
			answer: finalText,
		};
	}, {
		body: t.Object({
			messages: t.Array(t.Any()),
		}),
	});