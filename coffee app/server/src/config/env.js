import dotenv from 'dotenv';

dotenv.config();

const parsePromoCodes = (raw = 'BUNA10:10,WELCOME15:15,ETHIOPIA20:20') => {
  const map = new Map();
  raw
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean)
    .forEach((entry) => {
      const [code, pct] = entry.split(':');
      const percent = Number(pct);
      if (code && Number.isFinite(percent) && percent > 0 && percent <= 80) {
        map.set(code.trim().toUpperCase(), percent);
      }
    });
  return map;
};

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  isProduction: process.env.NODE_ENV === 'production',
  port: Number(process.env.PORT) || 5000,
  databaseUrl: process.env.DATABASE_URL || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? (() => {
          throw new Error('JWT_SECRET must be set in production');
        })()
      : 'buna-coffee-dev-secret-change-in-production-min-32-chars'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  cookieName: process.env.COOKIE_NAME || 'buna_token',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  deliveryFeeEtb: Number(process.env.DELIVERY_FEE_ETB ?? 50),
  freeDeliveryThresholdEtb: Number(process.env.FREE_DELIVERY_THRESHOLD_ETB ?? 1500),
  promoCodes: parsePromoCodes(process.env.PROMO_CODES),
  paymentMode: (process.env.PAYMENT_MODE || 'sandbox').toLowerCase(),
  chapa: {
    secretKey: process.env.CHAPA_SECRET_KEY || '',
    webhookSecret: process.env.CHAPA_WEBHOOK_SECRET || '',
    baseUrl: process.env.CHAPA_BASE_URL || 'https://api.chapa.co/v1',
  },
  telebirr: {
    appId: process.env.TELEBIRR_APP_ID || '',
    appKey: process.env.TELEBIRR_APP_KEY || '',
    shortCode: process.env.TELEBIRR_SHORT_CODE || '',
    publicKey: process.env.TELEBIRR_PUBLIC_KEY || '',
    baseUrl: process.env.TELEBIRR_BASE_URL || '',
  },
  cloudinary: {
    cloudName: process.env.CLOUDINARY_CLOUD_NAME || '',
    apiKey: process.env.CLOUDINARY_API_KEY || '',
    apiSecret: process.env.CLOUDINARY_API_SECRET || '',
  },
};
