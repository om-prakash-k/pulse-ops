import { useEffect, useState } from 'react';
import type { ToastProps } from './interface';

export const Toast = ({ message }: ToastProps) => {
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const timer = window.setTimeout(() => setVisible(false), 8000);
    return () => window.clearTimeout(timer);
  }, []);
  return visible ? (
    <div className="refresh-toast" role="status">
      {message}
    </div>
  ) : null;
};
