import React, { useEffect, useState, useRef } from 'react';

interface AnimatedCounterProps {
  value: number;
  duration?: number;
  formatter?: (val: number) => string;
  className?: string;
}

const easeOutCubic = (t: number): number => {
  return 1 - Math.pow(1 - t, 3);
};

export const AnimatedCounter: React.FC<AnimatedCounterProps> = ({ 
  value, 
  duration = 600, 
  formatter = (v) => v.toFixed(2),
  className = "" 
}) => {
  const [displayValue, setDisplayValue] = useState(value);
  const startTime = useRef<number | null>(null);
  const startValue = useRef<number>(value);
  const endValue = useRef<number>(value);
  const requestRef = useRef<number | null>(null);

  useEffect(() => {
    if (value === endValue.current) return;
    
    startValue.current = displayValue;
    endValue.current = value;
    startTime.current = null;
    
    const animate = (time: number) => {
      if (startTime.current === null) startTime.current = time;
      const progress = Math.min((time - startTime.current) / duration, 1);
      
      // Apply cubic bezier-like easing (easeOut)
      const easedProgress = easeOutCubic(progress);
      
      const current = startValue.current + (endValue.current - startValue.current) * easedProgress;
      setDisplayValue(current);

      if (progress < 1) {
        requestRef.current = requestAnimationFrame(animate);
      }
    };

    requestRef.current = requestAnimationFrame(animate);

    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [value, duration]);

  return <span className={className}>{formatter(displayValue)}</span>;
};