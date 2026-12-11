import type React from 'react';

/**
 * Navigation & Conversion links helper
 */

export const CONSULTATION_URL = 'https://naver.me/5imEQFuO';

/**
 * Opens the consultation application form in a new window/tab
 */
export const openConsultationPage = () => {
  if (typeof window !== 'undefined') {
    window.open(CONSULTATION_URL, '_blank', 'noopener,noreferrer');
  }
};

/**
 * Detects whether the current device is mobile or desktop/PC
 */
export const isMobileDevice = (): boolean => {
  if (typeof window === 'undefined') return false;
  const userAgentCheck = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent
  );
  const touchAndWidthCheck =
    ('ontouchstart' in window || navigator.maxTouchPoints > 0) &&
    window.matchMedia('(max-width: 1024px)').matches;
  return userAgentCheck || touchAndWidthCheck;
};

/**
 * Handles phone click by opening consultation page
 */
export const handlePhoneClick = (
  e: React.MouseEvent<HTMLElement>
) => {
  e.preventDefault();
  openConsultationPage();
};
