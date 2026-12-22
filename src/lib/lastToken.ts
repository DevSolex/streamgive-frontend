// Remembers the last token a donor chose on the create-stream form, so a donor
// who always gives in one token does not have to pick it again on every visit.
//
// Only the fixed choices are remembered. A custom asset needs a contract
// address typed in each time, so remembering "custom" alone would not help.

export const LAST_TOKEN_STORAGE_KEY = 'streamgive:lastToken';

export const REMEMBERED_TOKEN_CHOICES = ['native', 'usdc'] as const;

export type RememberedTokenChoice = (typeof REMEMBERED_TOKEN_CHOICES)[number];

function isRememberedTokenChoice(value: unknown): value is RememberedTokenChoice {
  return REMEMBERED_TOKEN_CHOICES.some((choice) => choice === value);
}

/**
 * Returns the stored token choice, or null when nothing usable is stored.
 * A stored value that is no longer an available choice, or storage that is
 * blocked (private browsing, disabled cookies), both read as "nothing stored".
 */
export function getStoredTokenChoice(): RememberedTokenChoice | null {
  try {
    const stored = localStorage.getItem(LAST_TOKEN_STORAGE_KEY);
    return isRememberedTokenChoice(stored) ? stored : null;
  } catch {
    return null;
  }
}

/** Stores the donor's token choice. Ignores unsupported choices and blocked storage. */
export function storeTokenChoice(choice: string): void {
  if (!isRememberedTokenChoice(choice)) return;
  try {
    localStorage.setItem(LAST_TOKEN_STORAGE_KEY, choice);
  } catch {
    // Storage can be unavailable (private browsing, quota). The form still
    // works for this visit; the choice just won't be remembered.
  }
}
