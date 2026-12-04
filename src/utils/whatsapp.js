const configuredPhone = import.meta.env.VITE_WHATSAPP_PHONE || '918806304371';

export const WHATSAPP_PHONE = configuredPhone.replace(/\D/g, '');
export const DEFAULT_WHATSAPP_MESSAGE = 'Hello OWL DEE WAY Team! 👋\n\nI\'m interested in your products and would like to know more. Could you please assist me?';

export const createWhatsAppUrl = (message) => (
  `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`
);
