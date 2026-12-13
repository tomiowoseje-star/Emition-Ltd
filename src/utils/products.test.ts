import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BELKIN_PRODUCT,
  FLAGSHIP_PRODUCT,
  PRODUCTS,
  PRODUCTS_SECTION_HEADING,
  PRODUCT_CATEGORIES,
  STRETCH_TIER_PRODUCT,
  buildProductOrderMessage,
  formatGbpPrice,
  getProductsByCategory,
} from './products';

test('PRODUCTS_SECTION_HEADING matches the exact user-requested Volt pun copy', () => {
  assert.equal(
    PRODUCTS_SECTION_HEADING,
    "Phone died? We won't say it's all your Volt. Get a charger.",
  );
});

test('PRODUCT_CATEGORIES exposes curated hardware tiers ending with locked Chimera Spawning', () => {
  assert.deepEqual(
    PRODUCT_CATEGORIES.map((c) => c.heading),
    ['Energy conduit', 'Force field', 'Stretch Tier', 'Chimera'],
  );
  const chimera = PRODUCT_CATEGORIES[PRODUCT_CATEGORIES.length - 1];
  assert.equal(chimera.id, 'chimera');
  assert.equal(chimera.locked, true);
  assert.equal(chimera.statusLabel, 'Spawning');
});

test('Curated hardware lineup is trimmed to exactly 3 items: MagSafe Flagship, Belkin 5K Stand, and Nimble Stretch Tier', () => {
  assert.equal(PRODUCTS.length, 3);
  assert.equal(FLAGSHIP_PRODUCT.name, 'MagSafe Charger (2m)');
  assert.equal(FLAGSHIP_PRODUCT.tier, 'flagship');
  assert.equal(FLAGSHIP_PRODUCT.tierLabel, 'Flagship');
  assert.equal(formatGbpPrice(FLAGSHIP_PRODUCT.priceGbp), '£149.00');

  assert.equal(
    BELKIN_PRODUCT.name,
    'Belkin BoostCharge Slim Magnetic Power Bank 5K with Stand',
  );
  assert.equal(BELKIN_PRODUCT.tier, 'portable');
  assert.equal(/companion/i.test(BELKIN_PRODUCT.tierLabel), false);
  assert.equal(formatGbpPrice(BELKIN_PRODUCT.priceGbp), '£149.95');

  assert.equal(STRETCH_TIER_PRODUCT.name, 'Nimble Champ Stretch 10K Charger');
  assert.equal(STRETCH_TIER_PRODUCT.tier, 'stretch');
  assert.equal(formatGbpPrice(STRETCH_TIER_PRODUCT.priceGbp), '£179.95');
  assert.match(STRETCH_TIER_PRODUCT.specNote, /backing Emition at a deeper level/i);
  assert.equal(getProductsByCategory('chimera').length, 0);
});

test('Every product has a real studio photo, positive profit margin, and formats a clean order message', () => {
  for (const product of PRODUCTS) {
    assert.ok(
      Boolean(product.imageSrc),
      `Product ${product.id} must define a studio photo`,
    );
    assert.ok(product.alt.trim().length > 10);
    assert.ok(
      product.profitGbp > 0 &&
        product.priceGbp !== null &&
        product.profitGbp < product.priceGbp,
      `Product ${product.id} must define a positive profitGbp below priceGbp`,
    );
  }

  const msg = buildProductOrderMessage(FLAGSHIP_PRODUCT);
  assert.match(msg, /MagSafe Charger \(2m\)/);
  assert.match(msg, /£149\.00/);
  assert.match(msg, /Energy conduit/);
});
