'use client';

import { useEffect, useRef, useState } from 'react';
import { HugeiconsIcon } from '@hugeicons/react';
import { SentIcon, Loading03Icon, Wifi01Icon, AlertCircleIcon } from '@hugeicons/core-free-icons';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';

// Matches the shape your /api/v1/chat route accepts and returns.
type ChatMessage = {
    id: string;
    role: 'user' | 'assistant';
    content: string;
    isError?: boolean;
};

const API_URL = 'http://localhost:3001/api/v1/chat';

const SUGGESTIONS = [
    'Ada berapa layanan yang sedang down saat ini?',
    'Bagaimana status jaringan di Kampus 3?',
    'LMS lagi bisa diakses gak?',
];

export default function ChatPage() {
    const [messages, setMessages] = useState<ChatMessage[]>([]);
    const [input, setInput] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const scrollRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        scrollRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isLoading]);

    async function sendMessage(text: string) {
        const trimmed = text.trim();
        if (!trimmed || isLoading) return;

        const userMessage: ChatMessage = {
            id: crypto.randomUUID(),
            role: 'user',
            content: trimmed,
        };
        const nextMessages = [...messages, userMessage];

        setMessages(nextMessages);
        setInput('');
        setIsLoading(true);

        try {
            const res = await fetch(API_URL, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                // Backend expects plain {role, content} messages — send full history
                // so multi-turn context (e.g. "kalau di Kampus 1 gimana?") works.
                body: JSON.stringify({
                    messages: nextMessages.map((m) => ({ role: m.role, content: m.content })),
                }),
            });

            if (!res.ok) {
                throw new Error(`Request failed with status ${res.status}`);
            }

            const data = await res.json();

            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: 'assistant',
                    content: data.answer ?? 'Tidak ada jawaban yang diterima dari server.',
                },
            ]);
        } catch (err) {
            setMessages((prev) => [
                ...prev,
                {
                    id: crypto.randomUUID(),
                    role: 'assistant',
                    content:
                        err instanceof Error
                            ? `Gagal menghubungi server: ${err.message}`
                            : 'Terjadi kesalahan yang tidak diketahui.',
                    isError: true,
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    }

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault();
        sendMessage(input);
    }

    function handleKeyDown(e: React.KeyboardEvent<HTMLTextAreaElement>) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage(input);
        }
    }

    return (
        <div className="flex h-dvh flex-col bg-[#0A0C10] text-slate-100">
            {/* Header */}
            <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-9 w-9 items-center justify-center rounded-md bg-cyan-500/10 ring-1 ring-cyan-400/30">
                        <HugeiconsIcon icon={Wifi01Icon} size={16} color="currentColor" className="text-cyan-400" />
                    </div>
                    <div>
                        <h1 className="text-sm font-semibold tracking-wide text-slate-100">
                            PTIPD NOC Assistant
                        </h1>
                        <p className="text-xs text-slate-500">
                            Monitoring Jaringan &amp; Layanan IT — UIN Malang
                        </p>
                    </div>
                </div>
                <Badge
                    variant="outline"
                    className="gap-1.5 border-emerald-400/30 bg-emerald-400/10 text-emerald-400"
                >
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                    Terhubung
                </Badge>
            </header>

            {/* Messages */}
            <ScrollArea className="flex-1">
                <div className="mx-auto flex max-w-2xl flex-col gap-4 px-4 py-6">
                    {messages.length === 0 && (
                        <div className="mt-10 flex flex-col items-center gap-4 text-center">
                            <p className="text-sm text-slate-500">
                                Tanyakan status jaringan atau layanan IT UIN Malang.
                            </p>
                            <div className="flex flex-wrap justify-center gap-2">
                                {SUGGESTIONS.map((s) => (
                                    <button
                                        key={s}
                                        onClick={() => sendMessage(s)}
                                        className="rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 text-xs text-slate-400 transition hover:border-cyan-400/30 hover:text-slate-200"
                                    >
                                        {s}
                                    </button>
                                ))}
                            </div>
                        </div>
                    )}

                    {messages.map((m) => (
                        <MessageBubble key={m.id} message={m} />
                    ))}

                    {isLoading && (
                        <div className="flex items-start gap-3">
                            <Avatar className="h-7 w-7 shrink-0">
                                <AvatarFallback className="bg-cyan-500/10 text-[10px] text-cyan-400">
                                    AI
                                </AvatarFallback>
                            </Avatar>
                            <Card className="flex items-center gap-2 border-white/10 bg-white/[0.03] px-4 py-3">
                                <HugeiconsIcon
                                    icon={Loading03Icon}
                                    size={14}
                                    color="currentColor"
                                    className="animate-spin text-slate-500"
                                />
                                <span className="text-xs text-slate-500">Mengambil data monitor…</span>
                            </Card>
                        </div>
                    )}

                    <div ref={scrollRef} />
                </div>
            </ScrollArea>

            {/* Input */}
            <form onSubmit={handleSubmit} className="border-t border-white/10 px-4 py-4">
                <div className="mx-auto flex max-w-2xl items-end gap-2">
                    <Textarea
                        value={input}
                        onChange={(e) => setInput(e.target.value)}
                        onKeyDown={handleKeyDown}
                        placeholder="Tulis pertanyaan Anda…"
                        rows={1}
                        className="max-h-32 min-h-[44px] resize-none border-white/10 bg-white/[0.03] text-sm text-slate-100 placeholder:text-slate-600 focus-visible:ring-cyan-400/40"
                    />
                    <Button
                        type="submit"
                        size="icon"
                        disabled={isLoading || !input.trim()}
                        className="h-11 w-11 shrink-0 bg-cyan-500 text-slate-950 hover:bg-cyan-400 disabled:opacity-40"
                    >
                        <HugeiconsIcon icon={SentIcon} size={16} color="currentColor" />
                    </Button>
                </div>
            </form>
        </div>
    );
}

function MessageBubble({ message }: { message: ChatMessage }) {
    const isUser = message.role === 'user';

    return (
        <div className={cn('flex items-start gap-3', isUser && 'flex-row-reverse')}>
            <Avatar className="h-7 w-7 shrink-0">
                <AvatarFallback
                    className={cn(
                        'text-[10px]',
                        isUser ? 'bg-white/10 text-slate-300' : 'bg-cyan-500/10 text-cyan-400'
                    )}
                >
                    {isUser ? 'Me' : 'AI'}
                </AvatarFallback>
            </Avatar>

            <Card
                className={cn(
                    'max-w-[85%] border px-4 py-3 text-sm leading-relaxed',
                    isUser
                        ? 'border-white/10 bg-white/[0.06] text-slate-100'
                        : message.isError
                            ? 'border-red-400/30 bg-red-400/[0.06] text-red-300'
                            : 'border-white/10 bg-white/[0.03] text-slate-200'
                )}
            >
                {message.isError && (
                    <div className="mb-1.5 flex items-center gap-1.5 text-xs font-medium text-red-400">
                        <HugeiconsIcon icon={AlertCircleIcon} size={14} color="currentColor" />
                        Error
                    </div>
                )}
                {isUser ? (
                    <p className="whitespace-pre-wrap">{message.content}</p>
                ) : (
                    <div className="prose-chat">
                        <ReactMarkdown remarkGfm={[remarkGfm]} components={markdownComponents}>
                            {message.content}
                        </ReactMarkdown>
                    </div>
                )}
            </Card>
        </div>
    );
}

// Lightweight markdown -> Tailwind styling (no @tailwindcss/typography dependency needed)
const markdownComponents = {
    p: (props: any) => <p className="mb-2 last:mb-0" {...props} />,
    strong: (props: any) => <strong className="font-semibold text-slate-100" {...props} />,
    ul: (props: any) => <ul className="mb-2 ml-4 list-disc space-y-1 last:mb-0" {...props} />,
    ol: (props: any) => <ol className="mb-2 ml-4 list-decimal space-y-1 last:mb-0" {...props} />,
    li: (props: any) => <li className="pl-1" {...props} />,
    h1: (props: any) => <h1 className="mb-2 mt-3 text-sm font-semibold text-slate-100 first:mt-0" {...props} />,
    h2: (props: any) => <h2 className="mb-2 mt-3 text-sm font-semibold text-slate-100 first:mt-0" {...props} />,
    h3: (props: any) => <h3 className="mb-1.5 mt-2.5 text-sm font-semibold text-slate-100 first:mt-0" {...props} />,
    hr: () => <hr className="my-3 border-white/10" />,
    code: (props: any) => (
        <code className="rounded bg-white/10 px-1 py-0.5 font-mono text-xs text-cyan-300" {...props} />
    ),
};