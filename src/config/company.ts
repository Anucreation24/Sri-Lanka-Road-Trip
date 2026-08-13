export interface CompanyConfig {
  companyName: string;
  tagline: string;
  phone1: string;
  phone2: string;
  website: string;
  whatsappNumber: string;
  email: string;
  address: string;
  logoPath: string;
  bookingDefaultMessage: string;
}

export const COMPANY_CONFIG: CompanyConfig = {
  companyName: 'Thennakoon Tours (Pvt) Ltd',
  tagline: 'Drive • Explore • Discover Sri Lanka',
  phone1: '+94 77 123 4567',
  phone2: '+94 81 234 5678',
  website: 'https://thennakoontours.com',
  whatsappNumber: '94771234567',
  email: 'info@thennakoontours.com',
  address: 'Kandy & Colombo, Sri Lanka',
  logoPath: '/assets/ui/logo.svg',
  bookingDefaultMessage:
    "Hi Thennakoon Tours! 🇱🇰 I just played your Sri Lanka Road Trip game and would love to plan and book a custom private tour from Colombo to Kandy. Could you share details and vehicle availability?"
};

export function getWhatsAppBookingUrl(customRoute?: string): string {
  const text = customRoute
    ? `Hi Thennakoon Tours! 🇱🇰 I played the Sri Lanka Road Trip game and I'm interested in planning a ${customRoute} tour. Please share vehicle rates and itinerary options!`
    : COMPANY_CONFIG.bookingDefaultMessage;
  return `https://wa.me/${COMPANY_CONFIG.whatsappNumber}?text=${encodeURIComponent(text)}`;
}
