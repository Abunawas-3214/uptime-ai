'use client';

import { useChat } from '@ai-sdk/react';

export default function Page() {
  const { messages, input, handleInputChange, handleSubmit, error, isLoading } = useChat({
    api: '/api/v1/chat',
    maxSteps: 5,
  });

  return (
    <div className="flex flex-col w-full max-w-2xl py-24 mx-auto stretch">
      <h1 className="text-2xl font-bold mb-4">Uptime AI Assistant</h1>
      
      {messages.map(m => (
        <div key={m.id} className="whitespace-pre-wrap mb-4 p-4 bg-gray-100 rounded-lg dark:bg-gray-800">
          <strong>{m.role === 'user' ? 'User: ' : 'AI: '}</strong>
          <div className="mt-1">{m.content}</div>
          {m.toolInvocations && m.toolInvocations.length > 0 && (
            <div className="mt-2 text-sm text-blue-600">
              {m.toolInvocations.map(tool => (
                <div key={tool.toolCallId}>
                  🔧 Used tool: {tool.toolName}
                </div>
              ))}
            </div>
          )}
        </div>
      ))}

      {error && (
        <div className="text-red-500 p-4 border border-red-500 rounded">
          Error: {error.message}
        </div>
      )}

      {isLoading && (
        <div className="text-gray-500">Loading...</div>
      )}

      <form onSubmit={handleSubmit} className="fixed bottom-0 w-full max-w-2xl mb-8 p-4 bg-white dark:bg-black border-t">
        <div className="flex gap-2">
          <input
            className="flex-1 p-2 border border-gray-300 rounded text-black"
            value={input}
            placeholder="Ask about your uptime monitors..."
            onChange={handleInputChange}
          />
          <button type="submit" className="px-4 py-2 bg-blue-500 text-white rounded font-medium disabled:opacity-50" disabled={isLoading || !(input || '').trim()}>
            Send
          </button>
        </div>
      </form>
    </div>
  );
}
