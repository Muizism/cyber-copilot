// Bridge to handle browser API differences
declare global {
  const browser: typeof chrome;
}

// Ensure browser API is available
if (typeof browser === 'undefined') {
  (globalThis as any).browser = chrome;
}

// Initialize extension when DOM is ready
document.addEventListener('DOMContentLoaded', () => {
  console.log('Cyber Co-Pilot extension loaded');
});