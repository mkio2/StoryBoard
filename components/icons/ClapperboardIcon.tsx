
import React from 'react';

export const ClapperboardIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M20.2 6.2 3.8 6.2" />
    <path d="M5.4 3.8 2 6.2" />
    <path d="M18.6 3.8 22 6.2" />
    <path d="m3.8 6.2 2.2 14L18 20.2l2.2-14Z" />
    <path d="m8.2 12.2 3.8 3.6 3.8-3.6" />
    <path d="m12 15.8 V 10" />
  </svg>
);
