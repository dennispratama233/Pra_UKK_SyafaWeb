import React, { useState, useEffect } from 'react';
import { Clock } from 'lucide-react';

export default function PromoTimer({ promoEndsAt, onExpire }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    if (!promoEndsAt) return;

    const calculateTimeLeft = () => {
      const targetTime = new Date(promoEndsAt).getTime();
      const now = Date.now();
      const difference = targetTime - now;

      if (difference <= 0) {
        setTimeLeft(0);
        if (onExpire) onExpire();
      } else {
        setTimeLeft(Math.floor(difference / 1000));
      }
    };

    calculateTimeLeft();
    const interval = setInterval(calculateTimeLeft, 1000);
    return () => clearInterval(interval);
  }, [promoEndsAt, onExpire]);

  if (timeLeft <= 0) return null;

  const hours = Math.floor(timeLeft / 3600);
  const minutes = Math.floor((timeLeft % 3600) / 60);
  const seconds = timeLeft % 60;

  const pad = (n) => String(n).padStart(2, '0');

  return (
    <div className="inline-flex items-center space-x-1.5 bg-gradient-to-r from-rose-600 via-amber-600 to-rose-600 text-white font-extrabold text-[11px] px-3 py-1 rounded-full shadow-md animate-pulse">
      <Clock className="w-3.5 h-3.5 text-amber-200 animate-spin-slow" />
      <span>PROMO 24 JAM: {pad(hours)}:{pad(minutes)}:{pad(seconds)}</span>
    </div>
  );
}
