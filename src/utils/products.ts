import { resolveAssetUrl } from './assets';
import { BUSINESS_DETAILS, type ServiceOption } from './business';

export type ProductCategoryId =
  | 'energy-conduit'
  | 'energy-force-field'
  | 'energy-nexus'
  | 'chimera';

export type ProductTier = 'flagship' | 'portable' | 'stretch';

export type ProductIllustrationId =
  | '40w-dynamic-adapter'
  | '70w-power-adapter'
  | '35w-dual-port-adapter'
  | 'anker-maggo-5k-slim'
  | 'anker-nano-67w-node'
  | 'belkin-surgeplus-node'
  | 'anker-prime-100w-node'
  | 'anker-prime-250w-nexus'
  | 'anker-solix-c300-nexus'
  | 'belkin-3in1-nexus';

export interface ProductCategory {
  id: ProductCategoryId;
  heading: string;
  subtitle: string;
  serviceOption: ServiceOption;
  locked?: boolean;
  statusLabel?: string;
}

export interface ProductItem {
  id: string;
  displayName: string;
  bracketName?: string;
  name: string;
  priceGbp: number | null;
  /** Net profit per unit contributed to the £999,999 Master Plan fundraising goal */
  profitGbp: number;
  categoryId: ProductCategoryId;
  tier: ProductTier;
  tierLabel: string;
  specNote: string;
  alt: string;
  imageSrc?: string;
  illustrationId?: ProductIllustrationId;
}

export const PRODUCTS_SECTION_HEADING =
  "Phone died? We won't say it's all your Volt. Get a charger.";

export const PRODUCT_CATEGORIES: readonly ProductCategory[] = [
  {
    id: 'energy-conduit',
    heading: 'Energy Conduit',
    subtitle: 'Flagship magnetic charging conduit.',
    serviceOption: 'Electron Transfer / Charging',
  },
  {
    id: 'energy-force-field',
    heading: 'Force field',
    subtitle: 'Portable magnetic power bank with integrated stand.',
    serviceOption: 'Electron Transfer / Charging',
  },
  {
    id: 'energy-nexus',
    heading: 'Stretch Tier',
    subtitle: 'Back Emition at a deeper level with our Stretch Tier pack.',
    serviceOption: 'Support & Donations',
  },
  {
    id: 'chimera',
    heading: 'Chimera',
    subtitle: 'Next-generation adaptive electron architecture — locked while in synthesis.',
    serviceOption: 'About Emition / Say Hello',
    locked: true,
    statusLabel: 'Spawning',
  },
] as const;

export const PRODUCTS: readonly ProductItem[] = [
  {
    id: 'magsafe-charger-2m',
    displayName: 'Energy Conduit',
    bracketName: 'MagSafe Charger 2m',
    name: 'MagSafe Charger (2m)',
    priceGbp: 149.0,
    profitGbp: 12.0,
    categoryId: 'energy-conduit',
    tier: 'flagship',
    tierLabel: 'Flagship',
    specNote: '2 m extended magnetic wireless charging conduit — our flagship everyday electron link.',
    alt: 'Energy Conduit (MagSafe Charger 2m) precision silver and white magnetic disc with extended braided USB-C cable on dark slate',
    imageSrc: resolveAssetUrl(
      'src/assets/images/product_magsafe_charger_1m_1795927280040.jpg',
    ),
  },
  {
    id: 'belkin-boostcharge-slim-5k-stand',
    displayName: 'Force Field',
    bracketName: 'Belkin BoostCharge Slim Magnetic Power Bank 5K with Stand',
    name: 'Belkin BoostCharge Slim Magnetic Power Bank 5K with Stand',
    priceGbp: 149.95,
    profitGbp: 13.5,
    categoryId: 'energy-force-field',
    tier: 'portable',
    tierLabel: 'Magnetic 5K with Stand',
    specNote: '5,000 mAh magnetic snap-on pack with integrated metal kickstand for untethered evening power.',
    alt: 'Force Field (Belkin BoostCharge Slim Magnetic Power Bank 5K with Stand) upright on dark slate with metal kickstand deployed',
    imageSrc: resolveAssetUrl(
      'src/assets/images/product_belkin_5k_stand_1795927281883.jpg',
    ),
  },
  {
    id: 'nimble-champ-stretch-10k-charger',
    displayName: 'The Nexus',
    bracketName: 'Nimble Champ Stretch 10K Charger',
    name: 'Nimble Champ Stretch 10K Charger',
    priceGbp: 179.95,
    profitGbp: 21.0,
    categoryId: 'energy-nexus',
    tier: 'stretch',
    tierLabel: 'Stretch Tier',
    specNote:
      'Built for supporters backing Emition at a deeper level — every Stretch Tier unit puts more momentum directly behind Manchester evening power coverage and our Master Plan, alongside an integrated-cable 10K pack.',
    alt: 'The Nexus (Nimble Champ Stretch 10K Charger) compact charcoal power bank with integrated braided USB-C cable on dark obsidian slate',
    imageSrc: resolveAssetUrl(
      'src/assets/images/product_nimble_champ_10k_1795988123724.jpg',
    ),
  },
] as const;

export const FLAGSHIP_PRODUCT: ProductItem = PRODUCTS[0];
export const BELKIN_PRODUCT: ProductItem = PRODUCTS[1];
export const STRETCH_TIER_PRODUCT: ProductItem = PRODUCTS[2];

export function formatGbpPrice(priceGbp: number | null): string {
  if (priceGbp === null) {
    return 'Price TBC';
  }
  return `£${priceGbp.toFixed(2)}`;
}

export function getProductsByCategory(
  categoryId: ProductCategoryId,
): readonly ProductItem[] {
  return PRODUCTS.filter((product) => product.categoryId === categoryId);
}

export function getCategoryById(
  categoryId: ProductCategoryId,
): ProductCategory {
  const found = PRODUCT_CATEGORIES.find((cat) => cat.id === categoryId);
  if (!found) {
    throw new Error(`Unknown product category: ${categoryId}`);
  }
  return found;
}

export function buildProductOrderMessage(product: ProductItem): string {
  const priceText =
    product.priceGbp !== null ? ` (${formatGbpPrice(product.priceGbp)})` : '';
  const productLabel = product.bracketName
    ? `${product.displayName} (${product.bracketName})`
    : product.displayName;
  return `Interested in ${productLabel}${priceText} — ${BUSINESS_DETAILS.city} pickup or evening delivery.`;
}
