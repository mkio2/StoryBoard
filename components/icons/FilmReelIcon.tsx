import React from 'react';

export const FilmReelIcon: React.FC<{ className?: string }> = ({ className = "w-6 h-6" }) => (
  <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <path d="M14.5 3A2.5 2.5 0 0 1 17 5.5V7"/>
    <path d="M17 17v-1.5A2.5 2.5 0 0 0 14.5 13H11"/>
    <path d="M11 13H9.5A2.5 2.5 0 0 1 7 10.5V7"/>
    <path d="M7 7V5.5A2.5 2.5 0 0 1 9.5 3H11"/>
    <circle cx="12" cy="10" r="3"/>
    <path d="m19 17-6-4"/>
    <path d="m5 17 6-4"/>
  </svg>
);
