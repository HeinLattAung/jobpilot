import type { ResumeSuggestion } from '@jobpilot/shared';

/** The resume with the chosen lines replaced. Each original stands in the resume word for word. */
export function applySuggestions(resume: string, suggestions: ResumeSuggestion[]): string {
  return suggestions.reduce(
    // A function, because "$&" in a replacement text would have a special meaning.
    (text, { original, improved }) => text.replace(original, () => improved),
    resume,
  );
}

/** Whether the text still has a [placeholder] for a fact that only the user knows. */
export const hasPlaceholder = (text: string) => /\[[^\]]+\]/.test(text);
