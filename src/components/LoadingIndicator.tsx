import { motion } from 'framer-motion';

interface LoadingIndicatorProps {
  message?: string;
}

export function LoadingIndicator({ message = "Verifying..." }: LoadingIndicatorProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
      transition={{ duration: 0.3 }}
      className="flex justify-start"
    >
      <div className="bg-gray-800 rounded-2xl px-4 py-3">
        <div className="flex items-center gap-2">
          <motion.div
            className="flex gap-1"
            initial="start"
            animate="end"
          >
            {[0, 1, 2].map((index) => (
              <motion.div
                key={index}
                className="w-2 h-2 bg-gray-400 rounded-full"
                variants={{
                  start: { y: 0 },
                  end: { y: 0 }
                }}
                animate={{
                  y: [0, -8, 0],
                  transition: {
                    duration: 0.8,
                    repeat: Infinity,
                    delay: index * 0.1,
                    ease: "easeInOut"
                  }
                }}
              />
            ))}
          </motion.div>
          <motion.span
            className="text-sm text-gray-400"
            animate={{ opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 1.5, repeat: Infinity }}
          >
            {message}
          </motion.span>
        </div>
      </div>
    </motion.div>
  );
}