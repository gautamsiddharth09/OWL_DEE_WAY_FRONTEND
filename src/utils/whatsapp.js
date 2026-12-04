const configuredPhone = import.meta.env.VITE_WHATSAPP_PHONE || '918806304371';

export const WHATSAPP_PHONE = configuredPhone.replace(/\D/g, '');

export const createWhatsAppUrl = (message) => (
  `https://wa.me/${WHATSAPP_PHONE}?text=${encodeURIComponent(message)}`
);
