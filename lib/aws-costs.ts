// The AWS-costs-in-Power-BI test: a landing page (/aws-costs) that measures
// interest before the template is built.
//
// Pre-orders: a Stripe Payment Link at the early-bird price (product
// "AWS Costs Power BI Template (early-bird pre-order)"). After payment, Stripe
// shows its own confirmation page with a custom message, so there's no thanks
// page here. If the link is emptied, the button opens an email to CONTACT_EMAIL.
// Pre-orders show up in Stripe under Payments.
//
// Email sign-ups go to the askstack Worker's waitlist with source
// WAITLIST_SOURCE. To count them:
//   npx wrangler d1 execute <askstack db> --remote --command
//   "SELECT email, created_at FROM waitlist WHERE source = 'aws-costs-pbidocs' ORDER BY created_at DESC;"

import { CONTACT_EMAIL } from './model-review';

export const AWS_PREORDER_LINK = 'https://buy.stripe.com/bJecN7eh675T1TZ2vnejK01';

export const AWS_TEMPLATE_PRICE = '$99';
export const AWS_EARLY_BIRD_PRICE = '$49';

export const AWS_WAITLIST_SOURCE = 'aws-costs-pbidocs';
export const WAITLIST_API = 'https://askstack-api.kerndave.workers.dev/waitlist';

export function awsPreorderHref(): string {
  if (AWS_PREORDER_LINK) return AWS_PREORDER_LINK;
  const subject = encodeURIComponent('AWS costs Power BI template: early-bird pre-order');
  const body = encodeURIComponent(
    `I'd like to reserve the AWS costs template at the ${AWS_EARLY_BIRD_PRICE} early-bird price.\n\nRoughly how many AWS accounts we have:\nOther clouds we use (Azure, Google Cloud, none):\n`,
  );
  return `mailto:${CONTACT_EMAIL}?subject=${subject}&body=${body}`;
}
