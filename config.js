import 'dotenv/config';

export default {
  target: {
    city: 'Mississauga',
    category: 'restaurants',
    neighborhoods: ['Streetsville', 'Port Credit', 'Cooksville', 'Meadowvale', 'Erin Mills', 'Clarkson'],
    maxBusinesses: 50,
  },
  brand: {
    name: 'ZB Media Group',
    website: 'https://zbmediagroup.ca',
    email: 'info@zbmediagroup.ca',
    address: '2155 Burnhamthorpe Rd West, Mississauga, ON, L5L 5P4',
  },
  google: {
    apiKey: process.env.GOOGLE_PLACES_API_KEY,
    maxPhotosPerBusiness: 3,
    delayBetweenApiCalls: 1000,
    delayBetweenScrapes: 4000,
  },
  cloudflare: {
    apiToken: process.env.CLOUDFLARE_API_TOKEN,
    accountId: process.env.CLOUDFLARE_ACCOUNT_ID,
  },
  smtp: {
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
  email: {
    delayBetweenSends: 2000,
  },
};
