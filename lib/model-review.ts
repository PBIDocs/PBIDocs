// The paid expert model review. Payment runs through a Stripe Payment Link
// (created in the Stripe dashboard), not through functions/api/checkout.ts,
// which only handles the Pro subscription.
//
// To go live: paste the Payment Link URL below. In the link's settings, set
// "After payment" to redirect to https://pbidocs.com/model-review/thanks.
// While the URL is empty, the buy buttons open an email to CONTACT_EMAIL instead.

export const REVIEW_PAYMENT_LINK = 'https://buy.stripe.com/28E14pa0QgGtfKP6LDejK00';

export const REVIEW_PRICE = '$249';
// Launch offer for the first few reviews, in return for a testimonial.
// Set to '' when it ends (and change the Payment Link's price to match).
export const REVIEW_INTRO_PRICE = '$149';

export const REVIEW_TURNAROUND = '3 working days';
export const CONTACT_EMAIL = 'contact@pbidocs.com';

export function reviewBuyHref(): string {
  if (REVIEW_PAYMENT_LINK) return REVIEW_PAYMENT_LINK;
  const subject = encodeURIComponent('Power BI model review');
  const body = encodeURIComponent("I'd like a model review. My model is about:\n\n");
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}

export const reviewPriceLabel = REVIEW_INTRO_PRICE
  ? `${REVIEW_INTRO_PRICE} launch price (normally ${REVIEW_PRICE})`
  : REVIEW_PRICE;
