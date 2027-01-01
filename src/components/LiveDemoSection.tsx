import { Check, Copy, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import type { Snippet } from '../types/zap';
import { expandTriggerInText } from '../utils/expand';

interface LiveDemoSectionProps {
  folders: string[];
  snippets: Snippet[];
  onCreateSnippet: (input: {
    trigger: string;
    title: string;
    folder: string;
    body: string;
  }) => Snippet;
  onUpdateSnippet: (
    id: string,
    input: {
      trigger: string;
      title: string;
      folder: string;
      body: string;
    }
  ) => void;
  onDeleteSnippet: (id: string) => void;
  onIncrementUsage: (id: string) => void;
  onCopied: () => void;
}

export function LiveDemoSection({
  folders,
  snippets,
  onCreateSnippet,
  onUpdateSnippet,
  onDeleteSnippet,
  onIncrementUsage,
  onCopied,
}: LiveDemoSectionProps) {
  const sandboxRef = useRef<HTMLTextAreaElement>(null);
  const bodyRef = useRef<HTMLTextAreaElement>(null);

  const [activeFolder, setActiveFolder] = useState<string>('all');
  const [selectedId, setSelectedId] = useState<string | null>(
    () => snippets[0]?.id ?? null
  );
  const [isCreating, setIsCreating] = useState(false);

  const [sandboxText, setSandboxText] = useState('');
  const [lastExpanded, setLastExpanded] = useState<string | null>(null);

  const [trigger, setTrigger] = useState('');
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState(folders[0] ?? 'Client Ops');
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  const filteredSnippets = useMemo(() => {
    if (activeFolder === 'all') return snippets;
    return snippets.filter((s) => s.folder === activeFolder);
  }, [snippets, activeFolder]);

  const selectedSnippet = useMemo(
    () =>
      selectedId ? snippets.find((s) => s.id === selectedId) ?? null : null,
    [snippets, selectedId]
  );

  useEffect(() => {
    setError('');
    if (isCreating) {
      setTrigger('');
      setTitle('');
      setFolder(
        activeFolder === 'all' ? folders[0] ?? 'Client Ops' : activeFolder
      );
      setBody('');
      return;
    }
    if (selectedSnippet) {
      setTrigger(selectedSnippet.trigger);
      setTitle(selectedSnippet.title);
      setFolder(selectedSnippet.folder);
      setBody(selectedSnippet.body);
    }
  }, [selectedSnippet, isCreating, activeFolder, folders]);

  const handleSandboxChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const rawValue = e.target.value;
    const cursorPos = e.target.selectionStart ?? rawValue.length;
    const result = expandTriggerInText(rawValue, cursorPos, snippets);

    setSandboxText(result.nextText);
    if (result.matchedSnippet) {
      setLastExpanded(result.matchedSnippet.trigger);
      onIncrementUsage(result.matchedSnippet.id);
      window.requestAnimationFrame(() => {
        sandboxRef.current?.setSelectionRange(
          result.nextCursor,
          result.nextCursor
        );
      });
    }
  };

  const handleQuickTest = (trig: string) => {
    const matched =
      snippets.find((s) => s.trigger.trim().toLowerCase() === trig.toLowerCase()) ??
      snippets[0];
    if (!matched) {
      setSandboxText('');
      setLastExpanded(null);
      sandboxRef.current?.focus();
      return;
    }
    const result = expandTriggerInText(matched.trigger, matched.trigger.length, snippets);
    setSandboxText(result.nextText);
    if (result.matchedSnippet) {
      setLastExpanded(result.matchedSnippet.trigger);
      onIncrementUsage(result.matchedSnippet.id);
    }
    sandboxRef.current?.focus();
  };

  const handleCopy = async () => {
    if (!sandboxText) return;
    try {
      await navigator.clipboard.writeText(sandboxText);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = sandboxText;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
    }
    onCopied();
  };

  const insertVariable = (token: '{date}' | '{time}') => {
    const el = bodyRef.current;
    if (!el) {
      setBody((prev) => `${prev}${token}`);
      return;
    }
    const start = el.selectionStart ?? body.length;
    const end = el.selectionEnd ?? body.length;
    const next = body.slice(0, start) + token + body.slice(end);
    setBody(next);
    window.requestAnimationFrame(() => {
      el.focus();
      const pos = start + token.length;
      el.setSelectionRange(pos, pos);
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTrigger = trigger.trim();
    const trimmedTitle = title.trim();

    if (!trimmedTrigger) {
      setError('Enter a shortcut trigger such as a1 or a9.');
      return;
    }
    if (/\s/.test(trimmedTrigger)) {
      setError('Triggers cannot contain spaces.');
      return;
    }
    const duplicate = snippets.find(
      (s) =>
        s.trigger.trim().toLowerCase() === trimmedTrigger.toLowerCase() &&
        (isCreating || s.id !== selectedSnippet?.id)
    );
    if (duplicate) {
      setError(`Trigger "${trimmedTrigger}" already exists.`);
      return;
    }
    if (!trimmedTitle) {
      setError('Enter a title.');
      return;
    }
    if (!body.trim()) {
      setError('Enter expansion text.');
      return;
    }

    setError('');
    if (isCreating) {
      const created = onCreateSnippet({
        trigger: trimmedTrigger,
        title: trimmedTitle,
        folder,
        body,
      });
      setIsCreating(false);
      setSelectedId(created.id);
      if (activeFolder !== 'all' && activeFolder !== created.folder) {
        setActiveFolder(created.folder);
      }
    } else if (selectedSnippet) {
      onUpdateSnippet(selectedSnippet.id, {
        trigger: trimmedTrigger,
        title: trimmedTitle,
        folder,
        body,
      });
      if (activeFolder !== 'all' && activeFolder !== folder) {
        setActiveFolder(folder);
      }
    }
  };

  return (
    <section
      id="live-demo"
      className="border-b border-hairline bg-surface py-16 sm:py-24"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            Interactive Preview
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
            Try typing{' '}
            <span className="rounded-md border border-bolt-border/50 bg-bolt-soft px-2 py-0.5 font-mono text-2xl font-semibold text-bolt-ink sm:text-3xl">
              a1
            </span>{' '}
            right here.
          </h2>
          <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
            Type any trigger below and watch the full VA script drop in on the
            final keystroke, or customize your own snippets.
          </p>
        </div>

        <div className="mt-8 overflow-hidden rounded-2xl border border-hairline-strong bg-card shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-surface px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2.5">
              <img
                src="/logo.svg"
                alt=""
                className="h-5 w-5 rounded object-contain"
              />
              <span className="font-mono text-xs font-medium text-ink">
                Zap! VA Live Demo
              </span>
              <span
                className="h-2 w-2 rounded-full bg-emerald"
                aria-hidden="true"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              {['a1', 'a2', 'a3', 'a5'].map((trig) => (
                <button
                  key={trig}
                  type="button"
                  onClick={() => handleQuickTest(trig)}
                  className="min-h-[36px] rounded-md border border-hairline bg-card px-3 py-1 font-mono text-[11px] font-semibold text-ink hover:border-bolt-border hover:bg-bolt-soft hover:text-bolt-ink sm:min-h-[32px]"
                >
                  Test {trig}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 divide-y divide-hairline lg:grid-cols-12 lg:divide-x lg:divide-y-0">
            {/* Left: Interactive Live Typing Box */}
            <div className="flex flex-col p-5 lg:col-span-7">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-sm font-semibold text-ink">
                    Live Typing Box
                  </span>
                  {lastExpanded && (
                    <span className="rounded border border-bolt-border/50 bg-bolt-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-bolt-ink">
                      Expanded {lastExpanded}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={handleCopy}
                    disabled={!sandboxText}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-ink hover:bg-canvas disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <Copy className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
                    <span>Copy Text</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setSandboxText('');
                      setLastExpanded(null);
                      sandboxRef.current?.focus();
                    }}
                    disabled={!sandboxText}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-hairline bg-surface px-3 py-1.5 text-xs font-medium text-muted hover:text-ink disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Clear</span>
                  </button>
                </div>
              </div>

              <textarea
                ref={sandboxRef}
                value={sandboxText}
                onChange={handleSandboxChange}
                placeholder="Type a1, a2, a3, or a5 here and watch the full script write itself..."
                aria-label="Live Text Expansion Demo Box"
                className="min-h-[240px] w-full flex-1 resize-y rounded-xl border border-hairline bg-input-bg p-4 text-sm leading-relaxed text-ink placeholder:text-subtle focus:border-ink focus:outline-none"
              />

              <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setActiveFolder('all')}
                    className={`rounded-full border px-3 py-1 text-xs font-medium ${
                      activeFolder === 'all'
                        ? 'border-ink bg-ink text-ink-inv'
                        : 'border-hairline bg-canvas text-muted hover:border-hairline-strong hover:text-ink'
                    }`}
                  >
                    All ({snippets.length})
                  </button>
                  {folders.map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setActiveFolder(f)}
                      className={`rounded-full border px-3 py-1 text-xs font-medium ${
                        activeFolder === f
                          ? 'border-ink bg-ink text-ink-inv'
                          : 'border-hairline bg-canvas text-muted hover:border-hairline-strong hover:text-ink'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setIsCreating(true);
                    setSelectedId(null);
                  }}
                  className="inline-flex items-center gap-1 rounded-lg bg-accent px-3 py-1.5 text-xs font-semibold text-ink-inv hover:bg-accent-hover"
                >
                  <Plus className="h-3.5 w-3.5" strokeWidth={1.5} />
                  <span>New Snippet</span>
                </button>
              </div>

              <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {filteredSnippets.map((item) => {
                  const isSelected = !isCreating && item.id === selectedId;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setIsCreating(false);
                        setSelectedId(item.id);
                      }}
                      className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-left ${
                        isSelected
                          ? 'border-bolt-border bg-card'
                          : 'border-hairline bg-canvas hover:border-hairline-strong hover:bg-surface-hover'
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-2">
                        <span
                          className={`rounded border px-1.5 py-0.5 font-mono text-[11px] font-semibold ${
                            isSelected
                              ? 'border-bolt-border/60 bg-bolt-soft text-bolt-ink'
                              : 'border-hairline bg-surface text-ink'
                          }`}
                        >
                          {item.trigger}
                        </span>
                        <span className="truncate text-xs font-medium text-ink">
                          {item.title}
                        </span>
                      </div>
                      <span className="shrink-0 text-[11px] text-muted tabular-nums">
                        {item.usageCount}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right: Snippet Editor */}
            <form
              onSubmit={handleSave}
              className="flex flex-col bg-surface/60 p-5 lg:col-span-5"
            >
              <div className="flex items-center justify-between border-b border-hairline pb-3">
                <h3 className="text-sm font-semibold text-ink">
                  {isCreating ? 'New Snippet' : 'Edit Snippet'}
                </h3>
                <div className="flex items-center gap-2">
                  {!isCreating && selectedSnippet && (
                    <button
                      type="button"
                      onClick={() => {
                        onDeleteSnippet(selectedSnippet.id);
                        const next = snippets.find(
                          (s) => s.id !== selectedSnippet.id
                        );
                        if (next) {
                          setIsCreating(false);
                          setSelectedId(next.id);
                        } else {
                          setSelectedId(null);
                          setIsCreating(true);
                        }
                      }}
                      aria-label="Delete snippet"
                      className="inline-flex min-h-[40px] min-w-[40px] items-center justify-center gap-1 rounded-lg border border-hairline bg-canvas px-2.5 py-1.5 text-xs font-medium text-muted hover:border-danger/30 hover:bg-danger-soft hover:text-danger"
                    >
                      <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
                    </button>
                  )}
                  <button
                    type="submit"
                    className="inline-flex min-h-[40px] items-center gap-1 rounded-lg bg-accent px-4 py-1.5 text-xs font-semibold text-ink-inv hover:bg-accent-hover"
                  >
                    <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
                    <span>Save</span>
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                <div className="grid grid-cols-3 gap-2.5">
                  <div>
                    <label
                      htmlFor="demo-trigger"
                      className="block text-xs font-medium text-muted"
                    >
                      Trigger
                    </label>
                    <input
                      id="demo-trigger"
                      type="text"
                      value={trigger}
                      onChange={(e) => {
                        setTrigger(e.target.value);
                        setError('');
                      }}
                      placeholder="a9"
                      className="mt-1 w-full rounded-lg border border-hairline bg-input-bg px-3 py-2 font-mono text-sm font-semibold text-bolt-ink placeholder:text-subtle focus:border-ink focus:outline-none"
                    />
                  </div>
                  <div className="col-span-2">
                    <label
                      htmlFor="demo-folder"
                      className="block text-xs font-medium text-muted"
                    >
                      Folder
                    </label>
                    <select
                      id="demo-folder"
                      value={folder}
                      onChange={(e) => setFolder(e.target.value)}
                      className="mt-1 w-full rounded-lg border border-hairline bg-input-bg px-3 py-2 text-sm text-ink focus:border-ink focus:outline-none"
                    >
                      {folders.map((name) => (
                        <option key={name} value={name}>
                          {name}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="demo-title"
                    className="block text-xs font-medium text-muted"
                  >
                    Title
                  </label>
                  <input
                    id="demo-title"
                    type="text"
                    value={title}
                    onChange={(e) => {
                      setTitle(e.target.value);
                      setError('');
                    }}
                    placeholder="Client follow-up message"
                    className="mt-1 w-full rounded-lg border border-hairline bg-input-bg px-3 py-2 text-sm text-ink placeholder:text-subtle focus:border-ink focus:outline-none"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between gap-2">
                    <label
                      htmlFor="demo-body"
                      className="block text-xs font-medium text-muted"
                    >
                      Expansion Script
                    </label>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => insertVariable('{date}')}
                        className="rounded border border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] font-medium text-ink hover:border-ink"
                      >
                        {'{date}'}
                      </button>
                      <button
                        type="button"
                        onClick={() => insertVariable('{time}')}
                        className="rounded border border-hairline bg-canvas px-2 py-0.5 font-mono text-[10px] font-medium text-ink hover:border-ink"
                      >
                        {'{time}'}
                      </button>
                    </div>
                  </div>
                  <textarea
                    ref={bodyRef}
                    id="demo-body"
                    rows={8}
                    value={body}
                    onChange={(e) => {
                      setBody(e.target.value);
                      setError('');
                    }}
                    placeholder="Write the full text that expands when you type the trigger..."
                    className="mt-1.5 w-full resize-y rounded-lg border border-hairline bg-input-bg px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-subtle focus:border-ink focus:outline-none"
                  />
                </div>

                {error && (
                  <p role="alert" className="text-xs font-medium text-danger">
                    {error}
                  </p>
                )}
              </div>
            </form>
          </div>
        </div>
      </div>
    </section>
  );
}
