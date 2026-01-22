import ReactMarkdown from 'react-markdown';
import { CheckCircle, AlertTriangle, ExternalLink } from 'lucide-react';
import { motion } from 'framer-motion';
import { Timestamp } from './Timestamp';

interface Source {
  title: string;
  url: string;
}

interface MessageBubbleProps {
  content: string;
  trustScore?: number;
  positives?: string[];
  redFlags?: string[];
  sources?: Source[];
  timestamp: Date;
  isUser: boolean;
}

export function MessageBubble({
  content,
  trustScore,
  positives,
  redFlags,
  sources,
  timestamp,
  isUser
}: MessageBubbleProps) {
  const getTrustScoreColor = (score?: number) => {
    if (!score) return 'bg-gray-600';
    if (score >= 8) return 'bg-emerald-500';
    if (score >= 6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const getTrustScoreIcon = (score?: number) => {
    if (!score) return null;
    if (score >= 8) return <CheckCircle className="w-4 h-4" />;
    if (score >= 6) return <AlertTriangle className="w-4 h-4" />;
    return <AlertTriangle className="w-4 h-4" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      transition={{
        type: "spring",
        stiffness: 260,
        damping: 20,
        duration: 0.3
      }}
      className={`max-w-[85%] sm:max-w-[80%] rounded-2xl px-3 sm:px-4 py-3 ${
        isUser
          ? 'bg-blue-600 text-white'
          : 'bg-gray-800 text-gray-100'
      }`}
    >
      {/* Trust Score Badge */}
      {trustScore && (
        <div className="flex items-center gap-2 mb-3">
          <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium text-white ${getTrustScoreColor(trustScore)}`}>
            {getTrustScoreIcon(trustScore)}
            Trust Score: {trustScore}/10
          </div>
        </div>
      )}

      {/* Message Content */}
      <div className="text-sm leading-relaxed prose prose-sm max-w-none prose-invert">
        <ReactMarkdown
          components={{
            p: ({ children }) => <p className="mb-2 last:mb-0">{children}</p>,
            ul: ({ children }) => <ul className="mb-2 ml-4 list-disc">{children}</ul>,
            ol: ({ children }) => <ol className="mb-2 ml-4 list-decimal">{children}</ol>,
            li: ({ children }) => <li className="mb-1">{children}</li>,
            a: ({ href, children }) => (
              <a
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1"
              >
                {children}
                <ExternalLink className="w-3 h-3" />
              </a>
            ),
            strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
            em: ({ children }) => <em className="italic">{children}</em>,
          }}
        >
          {content}
        </ReactMarkdown>
      </div>

      {/* Positives */}
      {positives && positives.length > 0 && (
        <div className="mt-3 space-y-1">
          <div className="text-xs font-medium text-emerald-400 uppercase tracking-wide">Positives</div>
          {positives.map((positive, index) => (
            <div key={index} className="text-xs text-gray-300 flex items-start gap-2">
              <CheckCircle className="w-3 h-3 text-emerald-400 mt-0.5 flex-shrink-0" />
              {positive}
            </div>
          ))}
        </div>
      )}

      {/* Red Flags */}
      {redFlags && redFlags.length > 0 && (
        <div className="mt-3 space-y-1">
          <div className="text-xs font-medium text-red-400 uppercase tracking-wide">Red Flags</div>
          {redFlags.map((flag, index) => (
            <div key={index} className="text-xs text-gray-300 flex items-start gap-2">
              <AlertTriangle className="w-3 h-3 text-red-400 mt-0.5 flex-shrink-0" />
              {flag}
            </div>
          ))}
        </div>
      )}

      {/* Sources */}
      {sources && sources.length > 0 && (
        <div className="mt-3 pt-3 border-t border-gray-700">
          <div className="text-xs font-medium text-gray-400 uppercase tracking-wide mb-2">Sources</div>
          <div className="space-y-1">
            {sources.map((source, index) => (
              <a
                key={index}
                href={source.url}
                target="_blank"
                rel="noopener noreferrer"
                className="block text-xs text-blue-400 hover:text-blue-300 underline inline-flex items-center gap-1"
              >
                {source.title}
                <ExternalLink className="w-3 h-3" />
              </a>
            ))}
          </div>
        </div>
      )}

      {/* Timestamp */}
      <Timestamp timestamp={timestamp} />
    </motion.div>
  );
}