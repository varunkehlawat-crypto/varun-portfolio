'use client';

import React from 'react';
import { Code2 } from 'lucide-react';

interface TechIconProps {
  iconKey: string;
  color?: string;
  className?: string;
}

/**
 * Local inline SVG tech icons — zero external CDN dependencies (replaces cdn.simpleicons.org).
 */
export function TechIcon({ iconKey, color = 'currentColor', className = 'w-5 h-5' }: TechIconProps) {
  const key = iconKey.toLowerCase().trim();
  const common = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    'aria-hidden': true as const,
  };

  switch (key) {
    case 'react':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="2.2" fill={color} />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke={color} strokeWidth="1.5" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke={color} strokeWidth="1.5" transform="rotate(60 12 12)" />
          <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke={color} strokeWidth="1.5" transform="rotate(120 12 12)" />
        </svg>
      );
    case 'nextjs':
    case 'next.js':
      return (
        <svg {...common}>
          <circle cx="12" cy="12" r="10" stroke={color} strokeWidth="1.6" />
          <path d="M8.5 16V8.5L16.8 18.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M15.5 8.5V13.2" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
        </svg>
      );
    case 'typescript':
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke={color} strokeWidth="1.6" fill={`${color}18`} />
          <path d="M6.5 10.5H12.5M9.5 10.5V17.5" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
          <path d="M17.5 11.5C17.5 10.7 16.7 10.3 15.7 10.3C14.7 10.3 14 10.8 14 11.7C14 12.6 14.8 13 15.8 13.3C16.9 13.6 17.8 14.1 17.8 15.3C17.8 16.5 16.8 17.3 15.5 17.3C14.3 17.3 13.5 16.8 13.3 16" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'javascript':
      return (
        <svg {...common}>
          <rect x="2.5" y="2.5" width="19" height="19" rx="3" stroke={color} strokeWidth="1.6" fill={`${color}18`} />
          <path d="M11 10V15.5C11 16.7 10.2 17.3 9.1 17.3C8.3 17.3 7.7 16.9 7.4 16.3" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
          <path d="M17.4 11.4C17.3 10.6 16.6 10.2 15.6 10.2C14.6 10.2 13.9 10.8 13.9 11.6C13.9 12.5 14.7 12.9 15.7 13.2C16.8 13.6 17.6 14.1 17.6 15.2C17.6 16.4 16.7 17.3 15.4 17.3C14.2 17.3 13.4 16.7 13.2 15.9" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'nodejs':
    case 'node.js':
      return (
        <svg {...common}>
          <path d="M12 2.5L20.2 7.25V16.75L12 21.5L3.8 16.75V7.25L12 2.5Z" stroke={color} strokeWidth="1.6" fill={`${color}15`} />
          <path d="M9 15V9.5L15 15V9.5" stroke={color} strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'express':
      return (
        <svg {...common}>
          <rect x="2.5" y="4.5" width="19" height="15" rx="3" stroke={color} strokeWidth="1.5" />
          <path d="M6.5 9.5H10.5M6.5 12H9.8M6.5 14.5H10.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
          <path d="M13.5 9.5L17.5 14.5M17.5 9.5L13.5 14.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 'tailwind':
    case 'tailwind css':
      return (
        <svg {...common}>
          <path d="M12 6.5C9.3 6.5 7.7 7.8 7 10.4C8 9.1 9.2 8.6 10.5 8.9C11.3 9.1 11.8 9.7 12.4 10.3C13.4 11.3 14.5 12.4 17 12.4C19.7 12.4 21.3 11.1 22 8.5C21 9.8 19.8 10.3 18.5 10C17.7 9.8 17.2 9.2 16.6 8.6C15.6 7.6 14.5 6.5 12 6.5Z" fill={color} />
          <path d="M7 12.4C4.3 12.4 2.7 13.7 2 16.3C3 15 4.2 14.5 5.5 14.8C6.3 15 6.8 15.6 7.4 16.2C8.4 17.2 9.5 18.3 12 18.3C14.7 18.3 16.3 17 17 14.4C16 15.7 14.8 16.2 13.5 15.9C12.7 15.7 12.2 15.1 11.6 14.5C10.6 13.5 9.5 12.4 7 12.4Z" fill={color} />
        </svg>
      );
    case 'sqlite':
    case 'postgresql':
      return (
        <svg {...common}>
          <ellipse cx="12" cy="6" rx="7.5" ry="3" stroke={color} strokeWidth="1.6" fill={`${color}18`} />
          <path d="M4.5 6V18C4.5 19.66 7.86 21 12 21C16.14 21 19.5 19.66 19.5 18V6" stroke={color} strokeWidth="1.6" />
          <path d="M4.5 12C4.5 13.66 7.86 15 12 15C16.14 15 19.5 13.66 19.5 12" stroke={color} strokeWidth="1.5" />
        </svg>
      );
    case 'mongodb':
      return (
        <svg {...common}>
          <path d="M12 3C12 3 7.2 7.5 7.2 13C7.2 16.5 9.6 19.2 12 20.5C14.4 19.2 16.8 16.5 16.8 13C16.8 7.5 12 3 12 3Z" stroke={color} strokeWidth="1.6" fill={`${color}1E`} strokeLinejoin="round" />
          <path d="M12 7.5V21" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case 'supabase':
      return (
        <svg {...common}>
          <path d="M13.5 3L5 14H12L10.5 21L19 10H12L13.5 3Z" stroke={color} strokeWidth="1.7" fill={`${color}22`} strokeLinejoin="round" />
        </svg>
      );
    case 'git':
      return (
        <svg {...common}>
          <circle cx="7" cy="6" r="2.2" stroke={color} strokeWidth="1.7" />
          <circle cx="7" cy="18" r="2.2" stroke={color} strokeWidth="1.7" />
          <circle cx="17" cy="9" r="2.2" stroke={color} strokeWidth="1.7" />
          <path d="M7 8.2V15.8M17 11.2C17 14.2 14.5 15.5 11.5 15.5H7" stroke={color} strokeWidth="1.7" strokeLinecap="round" />
        </svg>
      );
    case 'vite':
      return (
        <svg {...common}>
          <path d="M4 5L12 20L20 5L12 8.5L4 5Z" stroke={color} strokeWidth="1.6" fill={`${color}18`} strokeLinejoin="round" />
          <path d="M12.5 5L10.5 11.5H13.5L11.5 16.5" stroke={color} strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
    case 'threejs':
    case 'three.js':
      return (
        <svg {...common}>
          <path d="M12 3L20.5 19H3.5L12 3Z" stroke={color} strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M12 9L16 16.5H8L12 9Z" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
        </svg>
      );
    case 'python':
      return (
        <svg {...common}>
          <path d="M12 3C8.5 3 8.8 4.6 8.8 4.6V7H12.2V7.8H7.2C7.2 7.8 4.5 7.5 4.5 11.2C4.5 14.9 6.8 14.7 6.8 14.7H8.4V12.8C8.4 12.8 8.3 10.5 10.6 10.5H14C14 10.5 15.8 10.5 15.8 8.7V5.3C15.8 5.3 16.1 3 12 3Z" stroke={color} strokeWidth="1.5" />
          <path d="M12 21C15.5 21 15.2 19.4 15.2 19.4V17H11.8V16.2H16.8C16.8 16.2 19.5 16.5 19.5 12.8C19.5 9.1 17.2 9.3 17.2 9.3H15.6V11.2C15.6 11.2 15.7 13.5 13.4 13.5H10C10 13.5 8.2 13.5 8.2 15.3V18.7C8.2 18.7 7.9 21 12 21Z" stroke={color} strokeWidth="1.5" />
          <circle cx="10.3" cy="5.5" r="0.8" fill={color} />
          <circle cx="13.7" cy="18.5" r="0.8" fill={color} />
        </svg>
      );
    case 'java':
      return (
        <svg {...common}>
          <path d="M6 12H15V15.5C15 17.7 13.2 19.5 11 19.5H10C7.8 19.5 6 17.7 6 15.5V12Z" stroke={color} strokeWidth="1.6" />
          <path d="M15 13H17C18.1 13 19 13.9 19 15C19 16.1 18.1 17 17 17H15" stroke={color} strokeWidth="1.6" />
          <path d="M9 9.5C9 8 10.5 7.5 10.5 6M12.5 9.5C12.5 8 14 7.5 14 6" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    default:
      return <Code2 className={className} style={{ color }} aria-hidden="true" />;
  }
}
