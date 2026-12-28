import type { Snippet } from '../types/zap';

export function resolveVariables(body: string, now: Date = new Date()): string {
  const dateStr = now.toLocaleDateString('en-PH', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const timeStr = now.toLocaleTimeString('en-PH', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  });

  return body.replace(/\{date\}/gi, dateStr).replace(/\{time\}/gi, timeStr);
}

export interface ExpansionResult {
  nextText: string;
  nextCursor: number;
  matchedSnippet: Snippet | null;
}

export function expandTriggerInText(
  text: string,
  cursorPos: number,
  snippets: Snippet[]
): ExpansionResult {
  if (cursorPos <= 0 || cursorPos > text.length) {
    return { nextText: text, nextCursor: cursorPos, matchedSnippet: null };
  }

  const beforeCursor = text.slice(0, cursorPos);

  // 1. Instant keystroke expansion (e.g. typing "a1" immediately writes the script)
  const immediateMatch = beforeCursor.match(/(?:^|[\s])(\S+)$/);
  if (immediateMatch) {
    const token = immediateMatch[1];
    const normalizedToken = token.toLowerCase();
    const matched =
      snippets.find(
        (s) => s.trigger.trim().toLowerCase() === normalizedToken
      ) ?? null;

    if (matched) {
      const hasLongerPrefixMatch = snippets.some((s) => {
        const t = s.trigger.trim().toLowerCase();
        return t.length > normalizedToken.length && t.startsWith(normalizedToken);
      });

      if (!hasLongerPrefixMatch) {
        const startIdx = cursorPos - token.length;
        const resolved = resolveVariables(matched.body);
        const nextText =
          text.slice(0, startIdx) + resolved + text.slice(cursorPos);
        const nextCursor = startIdx + resolved.length;
        return { nextText, nextCursor, matchedSnippet: matched };
      }
    }
  }

  // 2. Fallback: delimiter-based expansion on Space or Enter (useful if triggers share a prefix)
  const delimiter = text[cursorPos - 1];
  if (delimiter === ' ' || delimiter === '\n') {
    const beforeDelimiter = text.slice(0, cursorPos - 1);
    const tokenMatch = beforeDelimiter.match(/(?:^|[\s])(\S+)$/);
    if (tokenMatch) {
      const token = tokenMatch[1];
      const normalizedToken = token.toLowerCase();
      const matched =
        snippets.find(
          (s) => s.trigger.trim().toLowerCase() === normalizedToken
        ) ?? null;

      if (matched) {
        const startIdx = cursorPos - 1 - token.length;
        const resolved = resolveVariables(matched.body);
        const replacement = `${resolved}${delimiter}`;
        const nextText =
          text.slice(0, startIdx) + replacement + text.slice(cursorPos);
        const nextCursor = startIdx + replacement.length;
        return { nextText, nextCursor, matchedSnippet: matched };
      }
    }
  }

  return { nextText: text, nextCursor: cursorPos, matchedSnippet: null };
}
