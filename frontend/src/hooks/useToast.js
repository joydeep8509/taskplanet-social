import { useState, useRef, useCallback, useEffect } from 'react';

export function useToast(duration = 3000) {
  const [message, setMessage] = useState('');
  const timerRef = useRef(null);

  const showToast = useCallback(
    (nextMessage) => {
      setMessage(nextMessage);
      if (timerRef.current) clearTimeout(timerRef.current);
      timerRef.current = setTimeout(() => setMessage(''), duration);
    },
    [duration]
  );

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  return { toast: message, showToast };
}
