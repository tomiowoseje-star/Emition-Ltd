export interface BusinessDetails {
  name: string;
  businessType: string;
  tagline: string;
  city: string;
  address: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappDisplay: string;
  email: string;
  mainService: string;
  openingHours: string;
  mainCta: string;
}

export const BUSINESS_DETAILS: BusinessDetails = {
  name: 'Emition',
  businessType: 'Electron Merchant',
  tagline: 'Let here be light',
  city: 'Manchester',
  address: 'Piccadilly Station',
  phoneDisplay: '07597794912',
  phoneRaw: '07597794912',
  whatsappDisplay: '07597794912',
  email: 'tomiowoseje@yaho.com',
  mainService: 'Electron transfer',
  openingHours: '6-10 pm',
  mainCta: 'Light the way',
};

export type ServiceOption =
  | 'About Emition / Say Hello'
  | 'Support & Donations'
  | 'Electron Transfer / Charging';

export const SERVICE_OPTIONS: readonly ServiceOption[] = [
  'About Emition / Say Hello',
  'Support & Donations',
  'Electron Transfer / Charging',
] as const;

export type PreferredContactMethod = 'Phone Call' | 'WhatsApp' | 'Email';

export interface EnquiryFormValues {
  name: string;
  phone: string;
  serviceInterest: ServiceOption;
  preferredContact: PreferredContactMethod;
  message: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: Partial<Record<keyof EnquiryFormValues, string>>;
}

export function formatTelHref(phone: string): string {
  const cleaned = phone.replace(/[^\d+]/g, '');
  return `tel:${cleaned}`;
}

export function formatMailtoHref(email: string, subject?: string): string {
  const trimmed = email.trim();
  if (!subject || !subject.trim()) {
    return `mailto:${trimmed}`;
  }
  return `mailto:${trimmed}?subject=${encodeURIComponent(subject.trim())}`;
}

export function formatDirectionsHref(address: string, city: string): string {
  const query = `${address.trim()}, ${city.trim()}`;
  return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
}

export function formatWhatsAppHref(phone: string, message?: string): string {
  const digitsOnly = phone.replace(/\D/g, '');
  const internationalDigits = digitsOnly.startsWith('0')
    ? `44${digitsOnly.slice(1)}`
    : digitsOnly;

  const base = `https://wa.me/${internationalDigits}`;
  if (!message || !message.trim()) {
    return base;
  }
  return `${base}?text=${encodeURIComponent(message.trim())}`;
}

export function buildEnquiryWhatsAppMessage(values: EnquiryFormValues): string {
  const lines = [
    `Hello ${BUSINESS_DETAILS.name},`,
    `My name is ${values.name.trim()}.`,
    `Service enquiry: ${values.serviceInterest}`,
    `Preferred contact: ${values.preferredContact} (${values.phone.trim()})`,
  ];

  if (values.message.trim()) {
    lines.push(`Details: ${values.message.trim()}`);
  }

  return lines.join('\n');
}

export function validateEnquiryForm(values: EnquiryFormValues): ValidationResult {
  const errors: Partial<Record<keyof EnquiryFormValues, string>> = {};

  if (!values.name || values.name.trim().length < 2) {
    errors.name = 'Please enter your name (at least 2 characters).';
  }

  const phoneDigits = (values.phone || '').replace(/\D/g, '');
  if (!values.phone || phoneDigits.length < 9 || phoneDigits.length > 15) {
    errors.phone = 'Please enter a valid UK or international phone number.';
  }

  if (!SERVICE_OPTIONS.includes(values.serviceInterest)) {
    errors.serviceInterest = 'Please choose a service option.';
  }

  if (values.message && values.message.trim().length > 500) {
    errors.message = 'Please keep your message under 500 characters.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
