'use client';

import { useState, useRef, useEffect } from 'react';
import { Shield } from 'lucide-react';
import { motion } from 'framer-motion';
import { MessageBubble } from '@/components/MessageBubble';
import { ChatInput } from '@/components/ChatInput';
import { LoadingIndicator } from '@/components/LoadingIndicator';
import { AgentStudioChat } from '@/components/AgentStudioChat';
import { queryAgentStudio } from '@/lib/agentStudio';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  trustScore?: number;
  positives?: string[];
  redFlags?: string[];
  sources?: Array<{ title: string; url: string }>;
  timestamp: Date;
}

export default function Home() {
  // Check URL parameter for demo mode
  const [searchParams] = useState(() => {
    if (typeof window !== 'undefined') {
      return new URLSearchParams(window.location.search);
    }
    return new URLSearchParams();
  });

  const isDemoMode = searchParams.get('mode') === 'real';
  const [useRealAgent, setUseRealAgent] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: "👋 Hi! I'm your Web3 Verifier Agent. Ask me to verify any web3 project — e.g., 'Is Uniswap safe?' or 'Check the audit status for Aave'. I'll provide a trust score, evidence summary, and any red flags.",
      timestamp: new Date(),
    },
  ]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (message: string) => {
    setIsLoading(true);

    try {
      // Call Agent Studio for web3 verification
      const response = await queryAgentStudio({ query: message });

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.summary,
        trustScore: response.trustScore,
        positives: response.positives,
        redFlags: response.redFlags,
        sources: response.sources,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (error) {
      console.error('Agent Studio error:', error);
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "Sorry, I encountered an error while verifying this project. Please check your connection and try again.",
        timestamp: new Date(),
      };
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen bg-gray-950 max-w-4xl mx-auto">
      {/* Header */}
      <motion.header
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="border-b border-gray-800 bg-gray-900/50 backdrop-blur-sm px-4 sm:px-6 py-4"
      >
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <motion.div
              className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-lg flex items-center justify-center"
              whileHover={{ rotate: 360 }}
              transition={{ duration: 0.6 }}
            >
              <Shield className="w-5 h-5 text-white" />
            </motion.div>
            <div>
              <h1 className="text-lg sm:text-xl font-semibold text-white">Web3 Verifier Agent</h1>
              <p className="text-xs sm:text-sm text-gray-400">
                {isDemoMode
                  ? (useRealAgent ? 'Real Agent Studio' : 'Mock Mode')
                  : 'Mock Mode'
                } • Powered by Algolia
              </p>
            </div>
          </div>

          {/* Mode Toggle (only shown in demo mode) */}
          {isDemoMode && (
            <div className="flex items-center gap-2">
              <span className="text-xs text-gray-500">Demo:</span>
              <button
                onClick={() => setUseRealAgent(!useRealAgent)}
                className="px-2 py-1 text-xs bg-gray-700 hover:bg-gray-600 rounded border border-gray-600 transition-colors"
                title="Toggle between mock responses and real AI (for demonstration)"
              >
                {useRealAgent ? 'Real AI' : 'Mock Demo'}
              </button>
            </div>
          )}
        </div>
      </motion.header>

      {/* Chat Interface */}
      {useRealAgent ? (
        <AgentStudioChat onMessageSent={(message) => console.log('Real agent message:', message)} />
      ) : (
        <>
          {/* Messages */}
          <motion.div
            className="flex-1 overflow-y-auto px-4 sm:px-6 py-4 space-y-4"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
          >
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

            <div ref={messagesEndRef} />
          </motion.div>

          {/* Input */}
          <ChatInput
            onSendMessage={(message) => {
              const userMessage: Message = {
                id: Date.now().toString(),
                role: 'user',
                content: message,
                timestamp: new Date(),
              };
              setMessages(prev => [...prev, userMessage]);
              handleSendMessage(message);
            }}
            disabled={isLoading}
          />
        </>
      )}
    </div>
  );
}
