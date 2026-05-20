// ---------------------------------------------------------------------------
// Restaurants — fast-food vs sit-down classifier.
//
// Decides which of the two restaurant landing-page templates to use for a given
// business. This is the ONLY piece of restaurant-specific routing logic — the
// rest of the niche is just templates + copy.
// ---------------------------------------------------------------------------

// Google Places types that are definitively fast food / quick service.
const FAST_FOOD_TYPES = new Set([
  'fast_food_restaurant', 'hamburger_restaurant', 'sandwich_shop',
  'fried_chicken_restaurant', 'hot_dog_restaurant',
  'food_court', 'quick_bite',
]);

// Types that are definitively sit-down — these override even if the place
// also does delivery (e.g. an Italian spot that happens to ship via UberEats).
const SIT_DOWN_TYPES = new Set([
  'italian_restaurant', 'french_restaurant', 'japanese_restaurant',
  'indian_restaurant', 'thai_restaurant', 'chinese_restaurant',
  'korean_restaurant', 'vietnamese_restaurant', 'greek_restaurant',
  'mexican_restaurant', 'spanish_restaurant', 'turkish_restaurant',
  'lebanese_restaurant', 'brazilian_restaurant', 'fine_dining_restaurant',
  'steakhouse', 'seafood_restaurant', 'bar_and_grill', 'wine_bar',
  'sushi_restaurant', 'ramen_restaurant', 'brunch_restaurant',
  'pizza_restaurant', 'barbecue_restaurant',
]);

const FAST_FOOD_KEYWORDS = /fast food|burger joint|fried chicken|wings spot|quick serve|drive.?through|food truck|poutine|hot dog stand|sandwich shop|sub shop/i;

export function isFastFood(business) {
  const types = (business.subcategories || []).map(t => t.toLowerCase().replace(/\s+/g, '_'));

  // If ANY type is a known sit-down type, use sit-down template
  for (const t of types) {
    if (SIT_DOWN_TYPES.has(t)) return false;
  }

  // If primary type (category) is a fast food type, use fast food
  const primaryType = (business.category || '').toLowerCase().replace(/\s+/g, '_');
  if (FAST_FOOD_TYPES.has(primaryType)) return true;

  // Check all types against fast food set
  for (const t of types) {
    if (FAST_FOOD_TYPES.has(t)) return true;
  }

  // Keyword check on category name only (not subcategories — too noisy)
  if (FAST_FOOD_KEYWORDS.test(business.category)) return true;

  return false;
}
