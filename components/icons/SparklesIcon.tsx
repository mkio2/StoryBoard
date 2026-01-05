
import React from 'react';

export const SparklesIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M9.93 2.25 12 7.5l2.07-5.25" />
    <path d="M2.25 9.93 7.5 12l-5.25 2.07" />
    <path d="m12 16.5 2.07 5.25L12 24l-2.07-5.25" />
    <path d="M16.5 12l5.25 2.07-5.25 2.07" />
    <path d="M12 2.25 9.93 7.5l-5.25 2.43L9.93 12l-2.43 5.25L12 16.5l2.07-5.25 5.25-2.43L14.07 12l2.43-5.25Z" />
  </svg>
);
