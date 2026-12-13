import { useEffect, useRef, useState, type FormEvent } from 'react';
import {
  CheckCircle2,
  MessageCircle,
  Minus,
  Plus,
  ShoppingBag,
  X,
} from 'lucide-react';
import {
  BUSINESS_DETAILS,
  formatWhatsAppHref,
} from '../utils/business';
import {
  FUNDRAISING_GOAL_FORMATTED,
  formatFundraisingCounter,
} from '../utils/fundraising';
import {
  formatGbpPrice,
  getCategoryById,
  type ProductItem,
} from '../utils/products';
import { ProductVisual } from './ProductVisual';

interface PurchaseModalProps {
  product: ProductItem | null;
  raisedGbp: number;
  onClose: () => void;
  onCompletePurchase: (product: ProductItem, quantity: number) => void;
  onEnquireInstead: (product: ProductItem) => void;
}

interface PurchaseConfirmation {
  orderRef: string;
  quantity: number;
  totalGbp: number;
  profitAddedGbp: number;
  buyerName: string;
  buyerPhone: string;
  fulfilment: 'Manchester Piccadilly Pickup (6–10 pm)' | 'Evening Manchester Delivery';
}

const UK_PHONE_PATTERN = /^[0-9+\s()-]{9,18}$/;

export function PurchaseModal({
  product,
  raisedGbp,
  onClose,
  onCompletePurchase,
  onEnquireInstead,
}: PurchaseModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [fulfilment, setFulfilment] = useState<
    'Manchester Piccadilly Pickup (6–10 pm)' | 'Evening Manchester Delivery'
  >('Manchester Piccadilly Pickup (6–10 pm)');
  const [errors, setErrors] = useState<{ name?: string; phone?: string }>({});
  const [confirmation, setConfirmation] = useState<PurchaseConfirmation | null>(
    null,
  );
  const nameRef = useRef<HTMLInputElement | null>(null);

  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;

  const productId = product?.id ?? null;

  useEffect(() => {
    if (!productId) return;
    setQuantity(1);
    setBuyerName('');
    setBuyerPhone('');
    setFulfilment('Manchester Piccadilly Pickup (6–10 pm)');
    setErrors({});
    setConfirmation(null);

    const timer = window.setTimeout(() => {
      nameRef.current?.focus();
    }, 40);

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [productId]);

  if (!product) {
    return null;
  }

  const category = getCategoryById(product.categoryId);
  const unitPrice = product.priceGbp ?? 0;
  const totalGbp = Math.round(unitPrice * quantity * 100) / 100;
  const profitAddedGbp = Math.round(product.profitGbp * quantity * 100) / 100;

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: { name?: string; phone?: string } = {};
    const trimmedName = buyerName.trim();
    const trimmedPhone = buyerPhone.trim();

    if (trimmedName.length < 2) {
      nextErrors.name = 'Please enter your name.';
    }
    if (!UK_PHONE_PATTERN.test(trimmedPhone)) {
      nextErrors.phone = 'Please enter a valid UK mobile or phone number.';
    }

    if (nextErrors.name || nextErrors.phone) {
      setErrors(nextErrors);
      return;
    }

    setErrors({});
    onCompletePurchase(product, quantity);

    const orderRef = `EMT-${String(Math.floor(1000 + Math.random() * 9000))}`;
    setConfirmation({
      orderRef,
      quantity,
      totalGbp,
      profitAddedGbp,
      buyerName: trimmedName,
      buyerPhone: trimmedPhone,
      fulfilment,
    });
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="purchase-modal-title"
      data-testid="purchase-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#04060B]/82 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="relative w-full max-w-lg overflow-hidden rounded-sm border border-[#234C87]/80 bg-[#0B1528] shadow-2xl">
        <div className="flex items-center justify-between border-b border-[#234C87]/55 px-6 py-4">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="h-4 w-4 text-[#FFEB33]" aria-hidden="true" />
            <h2
              id="purchase-modal-title"
              className="font-display text-lg font-bold text-[#F9F8F5]"
            >
              {confirmation ? 'Purchase Confirmed' : 'Complete Charger Purchase'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close purchase dialog"
            className="rounded-sm p-1.5 text-[#C2C7D1] transition-colors hover:bg-[#142544] hover:text-white cursor-pointer"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <div className="max-h-[82vh] overflow-y-auto p-6">
          {confirmation ? (
            <div data-testid="purchase-confirmation" className="space-y-5">
              <div className="flex items-start gap-3">
                <CheckCircle2
                  className="mt-0.5 h-6 w-6 shrink-0 text-[#3EE0B5]"
                  aria-hidden="true"
                />
                <div>
                  <p className="text-xs font-semibold tracking-wider text-[#679CE0] tabular-nums">
                    Order #{confirmation.orderRef}
                  </p>
                  <p className="mt-1 text-base font-semibold text-white">
                    Thank you, {confirmation.buyerName}. Your {product.name} order
                    is confirmed.
                  </p>
                </div>
              </div>

              <div className="space-y-2 rounded-sm border border-[#234C87]/60 bg-[#070B14] p-4 text-sm text-[#C2C7D1]">
                <div className="flex justify-between gap-4">
                  <span>Item</span>
                  <span className="font-medium text-white text-right">
                    {product.name} × {confirmation.quantity}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Total</span>
                  <span className="font-bold text-[#FFEB33] tabular-nums">
                    {formatGbpPrice(confirmation.totalGbp)}
                  </span>
                </div>
                <div className="flex justify-between gap-4">
                  <span>Fulfilment</span>
                  <span className="text-white text-right">
                    {confirmation.fulfilment}
                  </span>
                </div>
                <div className="flex justify-between gap-4 border-t border-[#234C87]/45 pt-2">
                  <span className="text-[#3EE0B5]">
                    Profit added to Master Plan
                  </span>
                  <span
                    data-testid="purchase-profit-added"
                    className="font-bold text-[#3EE0B5] tabular-nums"
                  >
                    +{formatGbpPrice(confirmation.profitAddedGbp)}
                  </span>
                </div>
                <div className="flex justify-between gap-4 text-xs">
                  <span>Master Plan Fundraising</span>
                  <span className="font-semibold text-[#FFEB33] tabular-nums">
                    {formatFundraisingCounter(raisedGbp)}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={formatWhatsAppHref(
                    BUSINESS_DETAILS.phoneRaw,
                    `Hello ${BUSINESS_DETAILS.name}, I have purchased ${confirmation.quantity}x ${product.name} (${formatGbpPrice(confirmation.totalGbp)}) — Ref #${confirmation.orderRef}. ${confirmation.fulfilment}.`,
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-sm bg-[#FFEB33] px-5 py-2.5 text-xs font-bold text-[#102C52] transition-colors hover:bg-[#FFF480] whitespace-nowrap"
                >
                  <MessageCircle
                    className="h-4 w-4 text-[#102C52]"
                    aria-hidden="true"
                  />
                  <span>Send Order on WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={onClose}
                  className="rounded-sm border border-[#234C87] px-5 py-2.5 text-xs font-semibold text-white transition-colors hover:border-[#FFEB33] hover:text-[#FFEB33] cursor-pointer"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-5">
              {/* Product summary row */}
              <div className="flex gap-4 rounded-sm border border-[#234C87]/55 bg-[#070B14] p-3.5">
                <div className="w-24 shrink-0 overflow-hidden rounded-xs">
                  <ProductVisual product={product} />
                </div>
                <div className="flex flex-1 flex-col justify-between">
                  <div>
                    <p className="text-[11px] font-medium text-[#679CE0]">
                      {category.heading}
                    </p>
                    <h3 className="mt-0.5 text-sm font-semibold leading-snug text-white">
                      {product.name}
                    </h3>
                  </div>
                  <div className="mt-2 flex items-center justify-between gap-2">
                    <span className="text-base font-bold text-[#FFEB33] tabular-nums">
                      {formatGbpPrice(unitPrice)}
                    </span>
                    <div className="inline-flex items-center gap-2 rounded-sm border border-[#234C87] bg-[#0B1528] px-1.5 py-1">
                      <button
                        type="button"
                        aria-label="Decrease quantity"
                        onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                        className="p-0.5 text-[#C2C7D1] hover:text-white cursor-pointer"
                      >
                        <Minus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                      <span
                        data-testid="purchase-quantity"
                        className="min-w-[1.25rem] text-center text-xs font-bold text-white tabular-nums"
                      >
                        {quantity}
                      </span>
                      <button
                        type="button"
                        aria-label="Increase quantity"
                        onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                        className="p-0.5 text-[#C2C7D1] hover:text-white cursor-pointer"
                      >
                        <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Clean unboxed fundraising profit impact line */}
              <div className="flex items-center justify-between border-y border-[#234C87]/40 py-2.5 text-xs">
                <span className="text-[#C2C7D1]">
                  Profit added to Master Plan (£{FUNDRAISING_GOAL_FORMATTED} goal)
                </span>
                <span className="font-bold text-[#3EE0B5] tabular-nums">
                  +{formatGbpPrice(profitAddedGbp)}
                </span>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="purchase-buyer-name"
                    className="block text-xs font-medium text-white"
                  >
                    Your Name
                  </label>
                  <input
                    ref={nameRef}
                    id="purchase-buyer-name"
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => {
                      setBuyerName(e.target.value);
                      if (errors.name) setErrors((prev) => ({ ...prev, name: undefined }));
                    }}
                    placeholder="Full name"
                    className="mt-1.5 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7E8799] focus:border-[#FFEB33] focus:outline-none"
                  />
                  {errors.name && (
                    <p role="alert" className="mt-1 text-xs text-[#FFEB33]">
                      {errors.name}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="purchase-buyer-phone"
                    className="block text-xs font-medium text-white"
                  >
                    Phone or WhatsApp
                  </label>
                  <input
                    id="purchase-buyer-phone"
                    type="tel"
                    required
                    value={buyerPhone}
                    onChange={(e) => {
                      setBuyerPhone(e.target.value);
                      if (errors.phone) setErrors((prev) => ({ ...prev, phone: undefined }));
                    }}
                    placeholder="e.g. 07700 900123"
                    className="mt-1.5 block w-full rounded-sm border border-[#1D4273] bg-[#050507] px-3.5 py-2.5 text-sm text-white placeholder:text-[#7E8799] tabular-nums focus:border-[#FFEB33] focus:outline-none"
                  />
                  {errors.phone && (
                    <p role="alert" className="mt-1 text-xs text-[#FFEB33]">
                      {errors.phone}
                    </p>
                  )}
                </div>
              </div>

              <div>
                <span className="block text-xs font-medium text-white">
                  Collection or Delivery (Manchester · 6–10 pm)
                </span>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(
                    [
                      'Manchester Piccadilly Pickup (6–10 pm)',
                      'Evening Manchester Delivery',
                    ] as const
                  ).map((option) => {
                    const active = fulfilment === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={active}
                        onClick={() => setFulfilment(option)}
                        className={`rounded-sm border px-3 py-2 text-xs font-medium transition-colors cursor-pointer ${
                          active
                            ? 'border-[#FFEB33] bg-[#FFEB33] text-[#102C52] font-bold'
                            : 'border-[#1D4273] bg-[#050507] text-[#D7DBE3] hover:border-[#6BA0E6]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-col gap-3 pt-1 sm:flex-row sm:items-center sm:justify-between">
                <button
                  type="submit"
                  data-testid="complete-purchase-btn"
                  className="inline-flex items-center justify-center gap-2 rounded-sm bg-[#FFEB33] px-6 py-3 text-sm font-bold text-[#102C52] transition-colors hover:bg-[#FFF480] whitespace-nowrap cursor-pointer"
                >
                  <span>Complete Purchase · {formatGbpPrice(totalGbp)}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onEnquireInstead(product)}
                  className="text-xs font-medium text-[#679CE0] underline underline-offset-4 hover:text-[#FFEB33] cursor-pointer"
                >
                  Enquire instead
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
