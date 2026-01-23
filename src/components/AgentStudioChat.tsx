'use client';

import { useState } from 'react';
import { MessageBubble } from './MessageBubble';
import { LoadingIndicator } from './LoadingIndicator';

interface AgentStudioChatProps {
  onMessageSent?: (message: string) => void;
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  trustScore?: number;
  positives?: string[];
  redFlags?: string[];
  sources?: Array<{ title: string; url: string }>;
  timestamp: Date;
}

interface ParsedResponse {
  content: string;
  trustScore?: number;
  positives?: string[];
  redFlags?: string[];
  sources?: Array<{ title: string; url: string }>;
}

export function AgentStudioChat({ onMessageSent }: AgentStudioChatProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  // Parse Agent Studio response text into structured format
  const parseAgentStudioResponse = (data: any): ParsedResponse => {
    // Extract text content from parts
    let rawText = '';
    if (data.parts && Array.isArray(data.parts)) {
      const textParts = data.parts
        .filter((part: any) => part.type === 'text' && part.text)
        .map((part: any) => part.text);
      rawText = textParts.join(' ');
    } else if (data.content) {
      rawText = data.content;
    } else {
      rawText = JSON.stringify(data);
    }

    // Extract trust score
    const trustScoreMatch = rawText.match(/Trust Score:\s*(\d+)\/10/i);
    const trustScore = trustScoreMatch ? parseInt(trustScoreMatch[1]) : undefined;

    // Extract summary (text before structured sections)
    let summary = rawText;
    const positivesStart = rawText.indexOf('**Positives:**') !== -1 ? rawText.indexOf('**Positives:**') :
                          rawText.indexOf('Positives:') !== -1 ? rawText.indexOf('Positives:') : -1;

    if (positivesStart !== -1) {
      summary = rawText.substring(0, positivesStart).trim();
    }

    // Extract positives
    const positivesMatch = rawText.match(/\*\*Positives:\*\*([\s\S]*?)(?=\*\*Red Flags:|\*\*Sources:|$)/i) ||
                          rawText.match(/Positives:([\s\S]*?)(?=Red Flags:|Sources:|$)/i);

    let positives: string[] = [];
    if (positivesMatch) {
      positives = positivesMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('*') || line.startsWith('✓'))
        .map(line => line.replace(/^\*\s*/, '').replace(/^✓\s*/, '✓ ').trim())
        .filter(line => line.length > 0);
    }

    // Extract red flags
    const redFlagsMatch = rawText.match(/\*\*Red Flags:\*\*([\s\S]*?)(?=\*\*Sources:|$)/i) ||
                         rawText.match(/Red Flags:([\s\S]*?)(?=Sources:|$)/i);

    let redFlags: string[] = [];
    if (redFlagsMatch) {
      redFlags = redFlagsMatch[1]
        .split('\n')
        .map(line => line.trim())
        .filter(line => line.startsWith('*') || line.startsWith('⚠️'))
        .map(line => line.replace(/^\*\s*/, '').replace(/^⚠️\s*/, '⚠️ ').trim())
        .filter(line => line.length > 0);
    }

    // Extract sources
    const sourcesMatch = rawText.match(/\*\*Sources:\*\*([\s\S]*)$/i) ||
                        rawText.match(/Sources:([\s\S]*)$/i);

    let sources: Array<{ title: string; url: string }> = [];
    if (sourcesMatch) {
      const sourcesText = sourcesMatch[1];
      const urlMatches = sourcesText.match(/\[([^\]]+)\]\(([^)]+)\)/g);
      if (urlMatches) {
        sources = urlMatches.map(match => {
          const [, title, url] = match.match(/\[([^\]]+)\]\(([^)]+)\)/) || [];
          return { title: title || 'Source', url: url || '' };
        });
      }
    }

    return {
      content: summary,
      trustScore,
      positives: positives.length > 0 ? positives : undefined,
      redFlags: redFlags.length > 0 ? redFlags : undefined,
      sources: sources.length > 0 ? sources : undefined,
    };
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      role: 'user',
      content: input.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInput('');
    setIsLoading(true);

    onMessageSent?.(input.trim());

    try {
      console.log('🚀 Calling Agent Studio API...');

      const response = await fetch("https://skls36nhn2.algolia.net/agent-studio/1/agents/e385db91-5808-46dd-8a51-d2bbe802e137/completions?stream=false&compatibilityMode=ai-sdk-5", {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-algolia-application-id': 'SKLS36NHN2',
          'X-Algolia-API-Key': 'e4c8288772dadd97d53977513644afe5',
        },
        body: JSON.stringify({
          messages: [
            {
              role: "user",
              parts: [
                {
                  text: userMessage.content
                }
              ]
            }
          ]
        }),
      });

      if (!response.ok) {
        throw new Error(`API Error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      console.log('✅ Agent Studio Response:', data);

      // Parse the Agent Studio response into structured format
      const parsedResponse = parseAgentStudioResponse(data);

      const assistantMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: parsedResponse.content || 'I received your message but couldn\'t generate a response.',
        trustScore: parsedResponse.trustScore,
        positives: parsedResponse.positives,
        redFlags: parsedResponse.redFlags,
        sources: parsedResponse.sources,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);

    } catch (error) {
      console.error('❌ Agent Studio API Error:', error);

      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `Sorry, I encountered an error while processing your request: ${error instanceof Error ? error.message : 'Unknown error'}`,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full">
      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4">
        {messages.map((message) => (
          <div
            key={message.id}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            <MessageBubble
              content={message.content}
              trustScore={message.trustScore}
              positives={message.positives}
              redFlags={message.redFlags}
              sources={message.sources}
              timestamp={message.timestamp}
              isUser={message.role === 'user'}
            />
          </div>
        ))}

        {/* Loading Indicator */}
        {isLoading && <LoadingIndicator />}
      </div>

      {/* Input */}
      <div className="border-t border-gray-800 bg-gray-900/50 backdrop-blur-sm px-4 sm:px-6 py-4">
        <form onSubmit={handleSubmit} className="flex gap-3">
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about any web3 project..."
            className="flex-1 bg-gray-800 border border-gray-700 rounded-xl px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent disabled:opacity-50"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={!input.trim() || isLoading}
            className="bg-blue-600 hover:bg-blue-700 disabled:bg-gray-700 disabled:cursor-not-allowed rounded-xl px-4 py-3 transition-colors flex items-center justify-center disabled:opacity-50"
          >
            <span className="text-white">Send</span>
          </button>
        </form>
      </div>
    </div>
  );
}