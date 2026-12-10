declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

export function trackWhatsAppConversion(value = 1.0): void {
  if (typeof window === 'undefined') return;
  if (typeof window.gtag === 'function') {
    window.gtag('event', 'conversion', {
      send_to: 'AW-18495832129/IwXyCNfVgpIdEMGAwPNE',
      value,
      currency: 'BRL',
    });
  } else if (Array.isArray(window.dataLayer)) {
    window.dataLayer.push([
      'event',
      'conversion',
      {
        send_to: 'AW-18495832129/IwXyCNfVgpIdEMGAwPNE',
        value,
        currency: 'BRL',
      },
    ]);
  }
}
