/**
 * Spotifood's own details: contact section of the home page, subscription invoices.
 * Phone and address stay null until the real ones are given: nothing is shown rather than a
 * placeholder that looks invented.
 */
export const COMPANY: {
  name: string;
  phone: string | null;
  phoneE164: string | null;
  address: { fa: string; en: string } | null;
  email: string;
  website: string;
} = {
  name: "Spotifood",
  phone: null,
  phoneE164: null,
  address: null,
  email: "contact@spotifood.ir",
  website: "spotifood.ir",
};
