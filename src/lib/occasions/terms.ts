import type { Audience } from "./types";

/**
 * Order terms confirmed by the business for occasion orders. Occasion pages show these and
 * never the site-wide MOQ_STATEMENT. The delivery charge isn't confirmed, so nothing mentions it.
 */
export const ORDER_TERMS: Record<Audience, { minimum: string; payment: string; delivery: string }> = {
  personal: { minimum: "1 piece", payment: "50% advance", delivery: "3–7 working days" },
  corporate: { minimum: "50 boxes", payment: "50% advance", delivery: "7–10 days" },
};

/** Default for new corporate packages in /admin. */
export const CORPORATE_MIN_BOXES = 50;

export const ORDER_STEPS: Record<Audience, { title: string; text: string }[]> = {
  personal: [
    { title: "Choose your gift", text: "Pick a package or a product and note its code." },
    { title: "Message us on WhatsApp", text: "Send the code and the quantity. You can order from 1 piece." },
    { title: "Pay 50% in advance", text: "A 50% advance payment confirms your order." },
    { title: "Receive your order", text: "Delivery time is 3–7 working days." },
  ],
  corporate: [
    { title: "Choose your box", text: "Pick a package or the products you want and note the codes." },
    { title: "Message us on WhatsApp", text: "Send the codes, your quantity and your logo. Orders start at 50 boxes." },
    { title: "Pay 50% in advance", text: "A 50% advance payment confirms your order." },
    { title: "Receive your order", text: "Delivery time is 7–10 days." },
  ],
};

export const ORDER_FAQS: Record<Audience, { question: string; answer: string }[]> = {
  personal: [
    { question: "Can I order just one gift?", answer: "Yes. The minimum for a personal order is 1 piece." },
    { question: "How do I pay for a personal order?", answer: "You pay 50% in advance to confirm the order." },
    { question: "How long does a personal order take?", answer: "The delivery time is 3–7 working days." },
  ],
  corporate: [
    { question: "What is the minimum corporate order?", answer: "Corporate orders start at 50 boxes." },
    { question: "Can you add our company logo?", answer: "Yes. Every product can carry your company logo." },
    { question: "How do we pay for a corporate order?", answer: "You pay 50% in advance to confirm the order." },
    { question: "How long does a corporate order take?", answer: "The delivery time is 7–10 days." },
  ],
};
