declare global {
  interface Window {
    dataLayer?: unknown[];
    gtag?: (...args: unknown[]) => void;
  }
}

const GOOGLE_ADS_CONVERSION_SEND_TO = 'AW-18495832129/IwXyCNfVgpIdEMGAwPNE';

function ensureGtag(): (...args: unknown[]) => void {
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments);
    };
  }
  return window.gtag;
}

export function trackWhatsAppConversion(value = 1.0): void {
  if (typeof window === 'undefined') return;
  const gtag = ensureGtag();
  gtag('event', 'conversion', {
    send_to: GOOGLE_ADS_CONVERSION_SEND_TO,
    value,
    currency: 'BRL',
  });
}
