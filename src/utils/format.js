export const formatPrice = (n) => {
  const num = Number(n || 0);
  return `ETB ${num.toLocaleString('en-US')}`;
};

export const discountPercent = (price, discountPrice) => {
  if (!discountPrice || discountPrice >= price) return 0;
  return Math.round(((price - discountPrice) / price) * 100);
};

export const deliveryFee = 150;