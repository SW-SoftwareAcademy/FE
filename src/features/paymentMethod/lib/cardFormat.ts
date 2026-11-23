const digits = (value: string) => value.replace(/\D/g, "");

export const formatCardNumber = (value: string) =>
  digits(value)
    .slice(0, 16)
    .replace(/(\d{4})(?=\d)/g, "$1 ");

export const formatExpiry = (value: string) => {
  const raw = digits(value).slice(0, 4);
  return raw.length > 2 ? `${raw.slice(0, 2)} / ${raw.slice(2)}` : raw;
};

export const formatCvc = (value: string) => digits(value).slice(0, 3);

export const formatHolder = (value: string) => value.replace(/[^a-zA-Z ]/g, "").toUpperCase();

export const parseExpiry = (value: string) => {
  const raw = digits(value);
  return { month: Number(raw.slice(0, 2)), year: 2000 + Number(raw.slice(2, 4)) };
};

export const detectBrand = (cardNumber: string) => {
  const raw = digits(cardNumber);
  if (/^4/.test(raw)) return "VISA";
  if (/^(5[1-5]|2[2-7])/.test(raw)) return "Mastercard";
  if (/^35/.test(raw)) return "JCB";
  return "카드";
};

export const lastFour = (cardNumber: string) => digits(cardNumber).slice(-4);
