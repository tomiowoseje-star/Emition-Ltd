import { useEffect, useState, type FormEvent, type RefObject } from 'react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  Instagram,
  Loader2,
  Mail,
  MessageCircle,
} from 'lucide-react';
import {
  BUSINESS_DETAILS,
  SERVICE_OPTIONS,
  buildEnquiryWhatsAppMessage,
  formatDirectionsHref,
  formatMailtoHref,
  formatTelHref,
  formatWhatsAppHref,
  validateEnquiryForm,
  type EnquiryFormValues,
  type PreferredContactMethod,
  type ServiceOption,
} from '../utils/business';
import { EmitionWordmark } from './EmitionWordmark';

const FORMSPREE_ENDPOINT = 'https://formspree.io/f/xoewdwnk';

type SubmitStatus = 'idle' | 'submitting' | 'success' | 'error';

interface ContactSectionProps {
  selectedService: ServiceOption;
  onServiceChange: (service: ServiceOption) => void;
  prefilledMessage?: string;
  prefilledRevision?: number;
  nameInputRef: RefObject<HTMLInputElement | null>;
}

const INITIAL_VALUES = (service: ServiceOption): EnquiryFormValues => ({
  name: '',
  phone: '',
  serviceInterest: service,
  preferredContact: 'Phone Call',
  message: '',
});

export function ContactSection({
  selectedService,
  onServiceChange,
  prefilledMessage,
  prefilledRevision = 0,
  nameInputRef,
}: ContactSectionProps) {
  const [values, setValues] = useState<EnquiryFormValues>(() =>
    INITIAL_VALUES(selectedService),
  );
  const [errors, setErrors] = useState<
    Partial<Record<keyof EnquiryFormValues, string>>
  >({});
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('idle');
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submittedValues, setSubmittedValues] =
    useState<EnquiryFormValues | null>(null);
  const [copied, setCopied] = useState(false);

  const isSubmitting = submitStatus === 'submitting';

  useEffect(() => {
    setValues((prev) => ({
      ...prev,
      serviceInterest: selectedService,
    }));
  }, [selectedService]);

  useEffect(() => {
    if (prefilledRevision > 0 && prefilledMessage) {
      setSubmitStatus('idle');
      setSubmitError(null);
      setSubmittedValues(null);
      setValues((prev) => ({
        ...prev,
        serviceInterest: selectedService,
        message: prefilledMessage,
      }));
    }
  }, [prefilledRevision, prefilledMessage, selectedService]);

  const telHref = formatTelHref(BUSINESS_DETAILS.phoneRaw);
  const mailtoHref = formatMailtoHref(
    BUSINESS_DETAILS.email,
    `${BUSINESS_DETAILS.name} — ${values.serviceInterest}`,
  );
  const directionsHref = formatDirectionsHref(
    BUSINESS_DETAILS.address,
    BUSINESS_DETAILS.city,
  );
  const directWhatsappHref = formatWhatsAppHref(
    BUSINESS_DETAILS.phoneRaw,
    `Hello ${BUSINESS_DETAILS.name}, I would like to discuss ${values.serviceInterest} in ${BUSINESS_DETAILS.city}.`,
  );

  const clearFeedback = () => {
    if (submitStatus === 'success' || submitStatus === 'error') {
      setSubmitStatus('idle');
      setSubmitError(null);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isSubmitting) return;

    const validation = validateEnquiryForm(values);

    if (!validation.valid) {
      setErrors(validation.errors);
      setSubmitStatus('idle');
      setSubmitError(null);
      return;
    }

    setErrors({});
    setSubmitError(null);
    setSubmitStatus('submitting');

    const formData = new FormData(event.currentTarget);
    const snapshot: EnquiryFormValues = { ...values };

    try {
      const response = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        body: formData,
        headers: {
          Accept: 'application/json',
        },
      });

      if (response.ok) {
        setSubmittedValues(snapshot);
        setSubmitStatus('success');
        setCopied(false);
        setValues(INITIAL_VALUES(selectedService));
        return;
      }

      const payload = (await response.json().catch(() => null)) as {
        errors?: Array<{ message?: string }>;
        error?: string;
      } | null;

      const serverMessage =
        payload?.errors
          ?.map((item) => item.message)
          .filter(Boolean)
          .join('. ') ||
        payload?.error ||
        `We couldn't send your enquiry right now. Please try again or call ${BUSINESS_DETAILS.phoneDisplay}.`;

      setSubmitError(serverMessage);
      setSubmitStatus('error');
    } catch {
      setSubmitError(
        `Unable to reach the server right now. Please check your connection and try again, or call ${BUSINESS_DETAILS.phoneDisplay}.`,
      );
      setSubmitStatus('error');
    }
  };

  const handleCopySummary = async () => {
    if (!submittedValues || !navigator.clipboard) return;
    try {
      await navigator.clipboard.writeText(
        buildEnquiryWhatsAppMessage(submittedValues),
      );
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <section
      id="contact"
      className="border-b border-white/10 bg-[#06070B]/60 py-24 lg:py-32"
    >
      <div className="mx-auto max-w-6xl px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-12 lg:items-start">
          {/* Left column: Clean hairline direct contact list (Grid.io restraint) */}
          <div className="lg:col-span-5">
            <p className="text-xs font-medium tracking-wider text-[#679CE0]">
              Direct Contact
            </p>
            <h2
              className="mt-3 font-display text-3xl font-bold tracking-tight text-[#F9F8F5] sm:text-4xl"
              style={{ textWrap: 'balance' }}
            >
              <span className="text-[#FFEB33]">{BUSINESS_DETAILS.mainCta}.</span>{' '}
              Connect with <EmitionWordmark className="text-[#FFF8B3]" />.
            </h2>
            <p className="mt-4 text-base leading-relaxed text-[#C2C7D1]">
              Call, WhatsApp, email, or visit{' '}
              <span className="text-[#F9F8F5] font-medium">
                {BUSINESS_DETAILS.address}
              </span>{' '}
              between {BUSINESS_DETAILS.openingHours}.
            </p>

            <div className="mt-10 divide-y divide-white/10 border-t border-b border-white/10">
              <a
                href={telHref}
                className="flex items-center justify-between py-4 transition-colors hover:text-[#FFEB33]"
              >
                <div>
                  <p className="text-xs text-[#679CE0]">Call Directly</p>
                  <p className="mt-0.5 text-base font-bold text-white tabular-nums">
                    {BUSINESS_DETAILS.phoneDisplay}
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#FFEB33]">
                  Call Now
                </span>
              </a>

              <a
                href={directWhatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between py-4 transition-colors hover:text-[#FFEB33]"
              >
                <div>
                  <p className="text-xs text-[#679CE0]">WhatsApp</p>
                  <p className="mt-0.5 text-base font-bold text-white tabular-nums">
                    {BUSINESS_DETAILS.whatsappDisplay}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#C2C7D1]">
                  Open Chat
                </span>
              </a>

              <a
                href={mailtoHref}
                className="flex items-center justify-between py-4 transition-colors hover:text-[#FFEB33]"
              >
                <div>
                  <p className="text-xs text-[#679CE0]">Email</p>
                  <p className="mt-0.5 text-sm font-medium text-white break-all sm:text-base">
                    {BUSINESS_DETAILS.email}
                  </p>
                </div>
                <span className="text-xs font-medium text-[#C68B59] shrink-0">
                  Send Email
                </span>
              </a>

              <div className="flex items-center justify-between gap-4 py-4 text-sm text-[#C2C7D1]">
                <span>
                  {BUSINESS_DETAILS.address}, {BUSINESS_DETAILS.city}
                </span>
                <a
                  href={directionsHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs font-semibold text-[#FFEB33] hover:underline underline-offset-4 shrink-0"
                >
                  Directions
                </a>
              </div>
            </div>
          </div>

          {/* Right column: Clean hairline enquiry form */}
          <div className="lg:col-span-7">
            <div className="rounded-sm border border-white/12 bg-[#090F1C]/72 p-7 sm:p-10">
              <form
                action={FORMSPREE_ENDPOINT}
                method="POST"
                onSubmit={handleSubmit}
                noValidate
              >
                <h3 className="font-display text-2xl font-bold text-white">
                  Request Electron Transfer Details
                </h3>
                <p className="mt-1.5 text-sm text-[#B4B9C4]">
                  Choose your focus area and how you prefer {BUSINESS_DETAILS.name}{' '}
                  to reply.
                </p>

                <div className="mt-6 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-name"
                      className="block text-xs font-medium text-white"
                    >
                      Full Name
                    </label>
                    <input
                      ref={nameInputRef}
                      id="enquiry-name"
                      name="name"
                      type="text"
                      autoComplete="name"
                      required
                      disabled={isSubmitting}
                      value={values.name}
                      onChange={(e) => {
                        clearFeedback();
                        setValues((prev) => ({ ...prev, name: e.target.value }));
                        if (errors.name) {
                          setErrors((prev) => ({ ...prev, name: undefined }));
                        }
                      }}
                      placeholder="Your name"
                      aria-invalid={Boolean(errors.name)}
                      aria-describedby={errors.name ? 'enquiry-name-error' : undefined}
                      className="mt-2 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-3 text-sm text-white placeholder:text-[#7E8799] focus:border-[#FFEB33] focus:outline-none disabled:opacity-60"
                    />
                    {errors.name && (
                      <p
                        id="enquiry-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-[#FFEB33]"
                      >
                        {errors.name}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="enquiry-phone"
                      className="block text-xs font-medium text-white"
                    >
                      Phone or WhatsApp Number
                    </label>
                    <input
                      id="enquiry-phone"
                      name="phone"
                      type="tel"
                      autoComplete="tel"
                      required
                      disabled={isSubmitting}
                      value={values.phone}
                      onChange={(e) => {
                        clearFeedback();
                        setValues((prev) => ({ ...prev, phone: e.target.value }));
                        if (errors.phone) {
                          setErrors((prev) => ({ ...prev, phone: undefined }));
                        }
                      }}
                      placeholder="e.g. 07700 900123"
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'enquiry-phone-error' : undefined}
                      className="mt-2 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-3 text-sm text-white placeholder:text-[#7E8799] tabular-nums focus:border-[#FFEB33] focus:outline-none disabled:opacity-60"
                    />
                    {errors.phone && (
                      <p
                        id="enquiry-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs text-[#FFEB33]"
                      >
                        {errors.phone}
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="enquiry-service"
                      className="block text-xs font-medium text-white"
                    >
                      Service Interest
                    </label>
                    <select
                      id="enquiry-service"
                      name="serviceInterest"
                      disabled={isSubmitting}
                      value={values.serviceInterest}
                      onChange={(e) => {
                        clearFeedback();
                        const next = e.target.value as ServiceOption;
                        setValues((prev) => ({ ...prev, serviceInterest: next }));
                        onServiceChange(next);
                      }}
                      className="mt-2 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-3 text-sm text-white focus:border-[#FFEB33] focus:outline-none disabled:opacity-60"
                    >
                      {SERVICE_OPTIONS.map((option) => (
                        <option key={option} value={option}>
                          {option}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <span className="block text-xs font-medium text-white">
                      Preferred Reply Method
                    </span>
                    <input
                      type="hidden"
                      name="preferredContact"
                      value={values.preferredContact}
                    />
                    <div className="mt-2 grid grid-cols-3 gap-2">
                      {(['Phone Call', 'WhatsApp', 'Email'] as const).map(
                        (method: PreferredContactMethod) => {
                          const active = values.preferredContact === method;
                          return (
                            <button
                              key={method}
                              type="button"
                              disabled={isSubmitting}
                              aria-pressed={active}
                              onClick={() => {
                                clearFeedback();
                                setValues((prev) => ({
                                  ...prev,
                                  preferredContact: method,
                                }));
                              }}
                              className={`rounded-sm border px-2 py-3 text-xs font-medium transition-colors cursor-pointer whitespace-nowrap disabled:opacity-60 disabled:cursor-not-allowed ${
                                active
                                  ? 'border-[#FFEB33] bg-[#FFEB33] text-[#102C52] font-bold'
                                  : 'border-[#1D4273] bg-[#050507] text-[#D7DBE3] hover:border-[#6BA0E6]'
                              }`}
                            >
                              {method}
                            </button>
                          );
                        },
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-5">
                  <label
                    htmlFor="enquiry-message"
                    className="block text-xs font-medium text-white"
                  >
                    Brief Details (Optional)
                  </label>
                  <textarea
                    id="enquiry-message"
                    name="message"
                    rows={3}
                    disabled={isSubmitting}
                    value={values.message}
                    onChange={(e) => {
                      clearFeedback();
                      setValues((prev) => ({ ...prev, message: e.target.value }));
                      if (errors.message) {
                        setErrors((prev) => ({ ...prev, message: undefined }));
                      }
                    }}
                    placeholder={`Share your mobile charging or electron transfer enquiry in ${BUSINESS_DETAILS.city}...`}
                    aria-invalid={Boolean(errors.message)}
                    aria-describedby={errors.message ? 'enquiry-message-error' : undefined}
                    className="mt-2 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-3 text-sm text-white placeholder:text-[#7E8799] focus:border-[#FFEB33] focus:outline-none disabled:opacity-60"
                  />
                  {errors.message && (
                    <p
                      id="enquiry-message-error"
                      role="alert"
                      className="mt-1.5 text-xs text-[#FFEB33]"
                    >
                      {errors.message}
                    </p>
                  )}
                </div>

                <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <button
                    type="submit"
                    disabled={isSubmitting}
                    aria-busy={isSubmitting}
                    className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFEB33] px-7 py-3.5 text-sm font-bold text-[#102C52] transition-colors duration-200 hover:bg-[#FFF480] whitespace-nowrap cursor-pointer disabled:opacity-70 disabled:cursor-wait"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2
                          className="h-4 w-4 animate-spin text-[#102C52]"
                          aria-hidden="true"
                        />
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <span>{BUSINESS_DETAILS.mainCta}</span>
                        <ArrowRight
                          className="h-4 w-4 text-[#102C52]"
                          aria-hidden="true"
                        />
                      </>
                    )}
                  </button>

                  <p className="text-xs text-[#B4B9C4]">
                    Open {BUSINESS_DETAILS.openingHours} ·{' '}
                    <a
                      href={telHref}
                      className="font-semibold text-white underline underline-offset-4 hover:text-[#FFEB33] tabular-nums"
                    >
                      {BUSINESS_DETAILS.phoneDisplay}
                    </a>
                  </p>
                </div>

                {submitStatus === 'success' && submittedValues && (
                  <div
                    role="status"
                    aria-live="polite"
                    data-testid="contact-form-success"
                    className="mt-6 rounded-sm border border-[#FFEB33]/40 bg-[#050507]/90 p-5"
                  >
                    <div className="flex items-start gap-3">
                      <CheckCircle2
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#FFEB33]"
                        aria-hidden="true"
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-bold text-white">
                          Enquiry sent — thank you, {submittedValues.name}.
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#D7DBE3]">
                          We&apos;ve received your{' '}
                          <span className="font-semibold text-[#FFEB33]">
                            {submittedValues.serviceInterest}
                          </span>{' '}
                          request and will reply via{' '}
                          <span className="text-white">
                            {submittedValues.preferredContact}
                          </span>{' '}
                          ({submittedValues.phone}) during evening hours (
                          {BUSINESS_DETAILS.openingHours}).
                        </p>
                        <div className="mt-3 flex flex-wrap items-center gap-3">
                          <a
                            href={formatWhatsAppHref(
                              BUSINESS_DETAILS.phoneRaw,
                              buildEnquiryWhatsAppMessage(submittedValues),
                            )}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#FFEB33] hover:underline underline-offset-4"
                          >
                            <MessageCircle className="h-3.5 w-3.5" aria-hidden="true" />
                            <span>Also message on WhatsApp</span>
                          </a>
                          <button
                            type="button"
                            onClick={handleCopySummary}
                            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#B4B9C4] hover:text-white cursor-pointer"
                          >
                            {copied ? (
                              <>
                                <Check
                                  className="h-3.5 w-3.5 text-[#FFEB33]"
                                  aria-hidden="true"
                                />
                                <span>Copied</span>
                              </>
                            ) : (
                              <>
                                <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                                <span>Copy summary</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {submitStatus === 'error' && submitError && (
                  <div
                    role="alert"
                    aria-live="assertive"
                    data-testid="contact-form-error"
                    className="mt-6 rounded-sm border border-[#B52630]/70 bg-[#26090C]/75 p-4"
                  >
                    <div className="flex items-start gap-3">
                      <AlertCircle
                        className="mt-0.5 h-5 w-5 shrink-0 text-[#F87171]"
                        aria-hidden="true"
                      />
                      <div>
                        <p className="text-sm font-bold text-white">
                          Could not send enquiry
                        </p>
                        <p className="mt-1 text-xs leading-relaxed text-[#F5C2C7]">
                          {submitError}
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </form>

              {/* Subtle direct outreach row underneath the form */}
              <div
                data-testid="contact-reach-out-directly"
                className="mt-7 flex flex-col gap-3 border-t border-white/10 pt-6 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs font-medium tracking-wide text-[#9AA5B8]">
                  Or reach out directly
                </p>
                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="https://ig.me/m/didold_"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-2 text-xs font-medium text-[#E5E9F0] transition-colors duration-200 hover:border-[#FFEB33]/65 hover:text-[#FFEB33] whitespace-nowrap"
                  >
                    <Instagram className="h-3.5 w-3.5 text-[#FFEB33]" aria-hidden="true" />
                    <span>Message on Instagram</span>
                  </a>
                  <a
                    href="mailto:tomiowoseje@yahoo.com?subject=Emition%20Manchester"
                    className="inline-flex items-center gap-2 rounded-sm border border-[#1D4273] bg-[#050507] px-4 py-2 text-xs font-medium text-[#E5E9F0] transition-colors duration-200 hover:border-[#FFEB33]/65 hover:text-[#FFEB33] whitespace-nowrap"
                  >
                    <Mail className="h-3.5 w-3.5 text-[#679CE0]" aria-hidden="true" />
                    <span>Email Directly</span>
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
