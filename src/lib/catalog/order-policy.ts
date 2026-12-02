/**
 * Site-wide minimum order policy. The storefront shows this instead of each product's `moq`
 * column, which stays in Supabase (and in /admin) but is no longer displayed to customers.
 */
export const STANDARD_MOQ = 100;

export const MOQ_STATEMENT =
  "Standard minimum order: 100 pieces. Smaller quantities, even 1 piece, are possible at a higher unit price because of custom printing.";
