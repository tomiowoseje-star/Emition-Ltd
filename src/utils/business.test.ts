import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUSINESS_DETAILS,
  SERVICE_OPTIONS,
  buildEnquiryWhatsAppMessage,
  formatDirectionsHref,
  formatMailtoHref,
  formatTelHref,
  formatWhatsAppHref,
  validateEnquiryForm,
} from './business';

test('BUSINESS_DETAILS uses exact Emition facts with Electron Merchant and Electron transfer', () => {
  assert.equal(BUSINESS_DETAILS.name, 'Emition');
  assert.equal(BUSINESS_DETAILS.businessType, 'Electron Merchant');
  assert.equal(BUSINESS_DETAILS.tagline, 'Let here be light');
  assert.equal(BUSINESS_DETAILS.city, 'Manchester');
  assert.equal(BUSINESS_DETAILS.address, 'Piccadilly Station');
  assert.equal(BUSINESS_DETAILS.phoneRaw, '07597794912');
  assert.equal(BUSINESS_DETAILS.email, 'tomiowoseje@yaho.com');
  assert.equal(BUSINESS_DETAILS.mainService, 'Electron transfer');
  assert.equal(BUSINESS_DETAILS.openingHours, '6-10 pm');
  assert.equal(BUSINESS_DETAILS.mainCta, 'Light the way');
  assert.equal(
    SERVICE_OPTIONS.some((opt) => opt.includes('2040')),
    false,
  );
});

test('formatTelHref, formatMailtoHref, and formatDirectionsHref format actionable links', () => {
  assert.equal(formatTelHref('07597794912'), 'tel:07597794912');
  assert.equal(
    formatMailtoHref('tomiowoseje@yaho.com', 'Electron transfer enquiry'),
    'mailto:tomiowoseje@yaho.com?subject=Electron%20transfer%20enquiry',
  );
  assert.equal(
    formatDirectionsHref('Piccadilly Station', 'Manchester'),
    'https://www.google.com/maps/search/?api=1&query=Piccadilly%20Station%2C%20Manchester',
  );
});

test('formatWhatsAppHref converts UK local 07 mobile format to 44 international format', () => {
  assert.equal(formatWhatsAppHref('07597794912'), 'https://wa.me/447597794912');
  const withText = formatWhatsAppHref('07597794912', 'Hello Manchester');
  assert.equal(
    withText,
    'https://wa.me/447597794912?text=Hello%20Manchester',
  );
});

test('SERVICE_OPTIONS contains only the three simplified non-product contact options', () => {
  assert.deepEqual(SERVICE_OPTIONS, [
    'About Emition / Say Hello',
    'Support & Donations',
    'Electron Transfer / Charging',
  ]);
});

test('validateEnquiryForm rejects empty name and invalid phone numbers', () => {
  const result = validateEnquiryForm({
    name: ' ',
    phone: '123',
    serviceInterest: 'Electron Transfer / Charging',
    preferredContact: 'Phone Call',
    message: '',
  });

  assert.equal(result.valid, false);
  assert.ok(result.errors.name);
  assert.ok(result.errors.phone);
});

test('validateEnquiryForm accepts valid Emition Manchester enquiry submission', () => {
  const result = validateEnquiryForm({
    name: 'Claire Bennett',
    phone: '07700 900123',
    serviceInterest: 'About Emition / Say Hello',
    preferredContact: 'WhatsApp',
    message: 'Checking evening charging availability near Manchester Piccadilly.',
  });

  assert.equal(result.valid, true);
  assert.deepEqual(result.errors, {});
});

test('buildEnquiryWhatsAppMessage formats clean Emition inquiry summary', () => {
  const msg = buildEnquiryWhatsAppMessage({
    name: 'Claire Bennett',
    phone: '07700 900123',
    serviceInterest: 'Support & Donations',
    preferredContact: 'Phone Call',
    message: 'Evening callback between 6 and 10 pm preferred',
  });

  assert.match(msg, /Hello Emition,/);
  assert.match(msg, /Claire Bennett/);
  assert.match(msg, /Support & Donations/);
  assert.match(msg, /Evening callback between 6 and 10 pm preferred/);
});
