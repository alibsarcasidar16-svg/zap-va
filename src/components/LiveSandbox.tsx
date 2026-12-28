import { Copy, RotateCcw } from 'lucide-react';
import { useRef, useState } from 'react';
import type { Snippet } from '../types/zap';
import { expandTriggerInText } from '../utils/expand';

interface LiveSandboxProps {
  snippets: Snippet[];
  onExpandSnippet: (snippet: Snippet) => void;
  onCopied: () => void;
}

export function LiveSandbox({
  snippets,
  onExpandSnippet,
  onCopied,
}: LiveSandboxProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [text, setText] = useState('');
  const [lastTrigger, setLastTrigger] = useState<string | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const rawValue = e.target.value;
    const cursorPos = e.target.selectionStart ?? rawValue.length;
    const result = expandTriggerInText(rawValue, cursorPos, snippets);

    setText(result.nextText);
    if (result.matchedSnippet) {
      setLastTrigger(result.matchedSnippet.trigger);
      onExpandSnippet(result.matchedSnippet);
      window.requestAnimationFrame(() => {
        textareaRef.current?.setSelectionRange(
          result.nextCursor,
          result.nextCursor
        );
      });
    }
  };

  const handleCopy = async () => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    onCopied();
  };

  return (
    <section className="flex flex-1 flex-col bg-surface p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
        <div className="flex items-center gap-2.5">
          <h2 className="text-sm font-semibold text-ink">
            Live Expansion Sandbox
          </h2>
          {lastTrigger && (
            <span className="rounded border border-hairline bg-canvas px-1.5 py-0.5 font-mono text-[11px] font-medium text-accent">
              Expanded {lastTrigger}
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent disabled:cursor-not-allowed disabled:opacity-45"
          >
            <Copy className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
            <span>Copy Text</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setText('');
              setLastTrigger(null);
              textareaRef.current?.focus();
            }}
            disabled={!text}
            className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Clear</span>
          </button>
        </div>
      </div>

      <textarea
        ref={textareaRef}
        value={text}
        onChange={handleChange}
        placeholder="Type a trigger like /intro or /cal followed by Space or Enter"
        aria-label="Live Expansion Sandbox"
        className="min-h-[180px] w-full flex-1 resize-y rounded-xl border border-hairline bg-canvas p-4 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-accent focus:outline-none"
      />
    </section>
  );
}
