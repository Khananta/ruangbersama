'use client';

import React from 'react';

export const CuteLogo = ({ className = "w-10 h-10" }) => {
  return (
    <div className={`relative shrink-0 flex items-center justify-center select-none ${className}`}>
      <svg
        viewBox="0 0 48 48"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full drop-shadow-xs"
      >
        {/* Soft background glow */}
        <circle cx="24" cy="24" r="22" fill="#E0F2FE" />
        
        {/* Little Left Buddy (Boy/Khanif - Sky Blue) */}
        <g id="buddy-left">
          {/* Body */}
          <ellipse cx="17.5" cy="27" rx="9" ry="10" fill="#0284C7" />
          <ellipse cx="17.5" cy="27" rx="8" ry="9" fill="#38BDF8" />
          
          {/* Cute Eyes (Happy curved eyes ^) */}
          <path d="M14 25.5C14.8 24.2 16.2 24.2 17 25.5" stroke="#0C4A6E" strokeWidth="1.6" strokeLinecap="round" />
          
          {/* Cute Smile */}
          <path d="M17.5 28C18.2 29 19.5 29 20.2 28" stroke="#0C4A6E" strokeWidth="1.4" strokeLinecap="round" />
          
          {/* Pink Blush */}
          <circle cx="13.5" cy="28.5" r="1.6" fill="#F472B6" opacity="0.8" />
          
          {/* Tiny Arm reaching out */}
          <ellipse cx="22.5" cy="28.5" rx="2" ry="1.4" fill="#38BDF8" />
        </g>

        {/* Little Right Buddy (Girl/Arum - Warm Rose-Cream) */}
        <g id="buddy-right">
          {/* Body */}
          <ellipse cx="29.5" cy="28" rx="8.5" ry="9.5" fill="#FB7185" />
          <ellipse cx="29.5" cy="28" rx="7.5" ry="8.5" fill="#FDA4AF" />
          
          {/* Cute Eyes */}
          <path d="M30 26.5C30.8 25.2 32.2 25.2 33 26.5" stroke="#881337" strokeWidth="1.6" strokeLinecap="round" />
          
          {/* Cute Smile */}
          <path d="M27.5 29C28.2 30 29.5 30 30.2 29" stroke="#881337" strokeWidth="1.4" strokeLinecap="round" />
          
          {/* Pink Blush */}
          <circle cx="34" cy="29.5" r="1.6" fill="#F43F5E" opacity="0.8" />
          
          {/* Tiny Bow / Flower on ear */}
          <circle cx="34.5" cy="20.5" r="1.5" fill="#FDE047" />
          <circle cx="36" cy="21.5" r="1.2" fill="#F43F5E" />
        </g>

        {/* Little Sprout of Growth on top */}
        <g id="sprout">
          <path d="M22 17C22 14 20 12 18 13C18 15 19.5 17 22 17Z" fill="#10B981" />
          <path d="M22 17C23 13.5 26 12.5 27 14C27 16 24.5 17 22 17Z" fill="#34D399" />
          <path d="M22 20C22 18 22 17 22 16" stroke="#059669" strokeWidth="1.4" strokeLinecap="round" />
        </g>

        {/* Little floating love sparkle */}
        <path d="M24 7C24.5 5.8 26.5 6 26.5 7.5C26.5 9 24 10.5 24 10.5C24 10.5 21.5 9 21.5 7.5C21.5 6 23.5 5.8 24 7Z" fill="#F43F5E" />
      </svg>
    </div>
  );
};
