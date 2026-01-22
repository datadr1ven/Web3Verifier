'use client';

import { useEffect, useState } from 'react';

interface TimestampProps {
  timestamp: Date;
}

export function Timestamp({ timestamp }: TimestampProps) {
  const [formattedTime, setFormattedTime] = useState<string>('');

  useEffect(() => {
    // Only format on client-side to prevent hydration mismatch
    setFormattedTime(timestamp.toLocaleTimeString());
  }, [timestamp]);

  return (
    <div className="text-xs text-gray-500 mt-2">
      {formattedTime}
    </div>
  );
}