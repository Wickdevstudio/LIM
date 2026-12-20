import React from 'react';
import { cn } from '@/lib/utils';

export function AssociationLogo({
  className,
  size = 44,
}: {
  className?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={cn('shrink-0', className)}
      aria-label="The Lim Family Association of Thailand Emblem"
    >
      <circle cx="32" cy="32" r="30" fill="#711D24" stroke="#B99750" strokeWidth="2.5" />
      <circle
        cx="32"
        cy="32"
        r="25"
        stroke="#B99750"
        strokeWidth="1"
        strokeDasharray="3 2"
      />
      <rect
        x="17"
        y="17"
        width="30"
        height="30"
        rx="4"
        fill="#56141A"
        stroke="#B99750"
        strokeWidth="1.5"
      />
      <text
        x="32"
        y="40"
        textAnchor="middle"
        fill="#F5F0E5"
        fontSize="24"
        fontWeight="700"
        fontFamily="serif"
      >
        林
      </text>
    </svg>
  );
}
