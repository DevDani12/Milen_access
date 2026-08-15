export const paymentMethods = [
  {
    id: 'TELEBIRR',
    name: 'Telebirr',
    tagline: 'Ethio Telecom Mobile Money',
    color: '#009c4a',
    bg: '#e7f6ee',
    logo: 'T',
    image: '/pay-telebirr.jpg',
  },
  {
    id: 'CBE_BIRR',
    name: 'CBE Birr',
    tagline: 'Commercial Bank of Ethiopia',
    color: '#0057a7',
    bg: '#e8f1fa',
    logo: 'C',
    image: '/pay-cbe.ico',
  },
  {
    id: 'AMOLE',
    name: 'Amole',
    tagline: 'Dashen Bank Digital Wallet',
    color: '#c8102e',
    bg: '#fbe9ec',
    logo: 'A',
    image: '/pay-amole.png',
  },
  {
    id: 'CASH_ON_DELIVERY',
    name: 'Cash on Delivery',
    tagline: 'Pay when your order arrives',
    color: '#6b7280',
    bg: '#f3f4f6',
    logo: '₿',
  },
];

export const paymentMethod = (id) => paymentMethods.find((m) => m.id === id) || paymentMethods[3];

export const paymentStatusLabel = (method, status) => {
  if (method === 'CASH_ON_DELIVERY') return 'Pay on delivery';
  if (status === 'PAID') return 'Paid';
  return status || 'PENDING';
};

export const orderStatusPill = (status) => `status-${status || 'PENDING_PAYMENT'}`;