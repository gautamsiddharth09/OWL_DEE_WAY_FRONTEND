const copy = {
  en: {
    tagline: 'Same Day Delivery',
    hero: 'Everything You Need, Just Around You!',
    search: 'Search cakes, earbuds, sofas...',
    location: 'Delivering to',
    cart: 'Cart',
    login: 'Login',
  },
  hi: {
    tagline: 'सेम डे डिलीवरी',
    hero: 'जो चाहिए, पास ही मिलेगा!',
    search: 'केक, ईयरबड्स, सोफा खोजें...',
    location: 'डिलीवरी क्षेत्र',
    cart: 'कार्ट',
    login: 'लॉगिन',
  },
};

export const t = (lang, key) => copy[lang]?.[key] || copy.en[key];
