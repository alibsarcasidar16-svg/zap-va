import { Check, Trash2 } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import type { Snippet } from '../types/zap';

interface SnippetEditorProps {
  snippet: Snippet | null;
  isCreating: boolean;
  folders: string[];
  allSnippets: Snippet[];
  defaultFolder: string;
  onSave: (input: {
    trigger: string;
    title: string;
    folder: string;
    body: string;
  }) => void;
  onDelete: (id: string) => void;
}

export function SnippetEditor({
  snippet,
  isCreating,
  folders,
  allSnippets,
  defaultFolder,
  onSave,
  onDelete,
}: SnippetEditorProps) {
  const bodyRef = useRef<HTMLTextAreaElement>(null);
  const [trigger, setTrigger] = useState('');
  const [title, setTitle] = useState('');
  const [folder, setFolder] = useState(defaultFolder);
  const [body, setBody] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    setError('');
    if (isCreating) {
      setTrigger('/');
      setTitle('');
      setFolder(defaultFolder);
      setBody('');
      return;
    }
    if (snippet) {
      setTrigger(snippet.trigger);
      setTitle(snippet.title);
      setFolder(snippet.folder);
      setBody(snippet.body);
    }
  }, [snippet, isCreating, defaultFolder]);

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedTrigger = trigger.trim();
    const trimmedTitle = title.trim();

    if (!trimmedTrigger || trimmedTrigger === '/') {
      setError('Enter a shortcut trigger such as /intro.');
      return;
    }
    if (/\s/.test(trimmedTrigger)) {
      setError('Triggers cannot contain spaces.');
      return;
    }

    const duplicate = allSnippets.find(
      (s) =>
        s.trigger.trim().toLowerCase() === trimmedTrigger.toLowerCase() &&
        (isCreating || s.id !== snippet?.id)
    );
    if (duplicate) {
      setError(`Trigger "${trimmedTrigger}" already exists.`);
      return;
    }

    if (!trimmedTitle) {
      setError('Enter a title for this snippet.');
      return;
    }

    if (!body.trim()) {
      setError('Enter expansion text.');
      return;
    }

    setError('');
    onSave({
      trigger: trimmedTrigger,
      title: trimmedTitle,
      folder,
      body,
    });
  };

  if (!isCreating && !snippet) {
    return (
      <div className="flex flex-1 items-center justify-center border-b border-hairline bg-canvas p-8 text-sm text-muted">
        Select a shortcut to edit or create a new snippet.
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col border-b border-hairline bg-canvas p-5"
    >
      <div className="flex items-center justify-between gap-3 border-b border-hairline pb-3">
        <h2 className="text-sm font-semibold text-ink">
          {isCreating ? 'New Snippet' : 'Edit Snippet'}
        </h2>

        <div className="flex items-center gap-2">
          {!isCreating && snippet && (
            <button
              type="button"
              onClick={() => onDelete(snippet.id)}
              className="inline-flex items-center gap-1 rounded-lg border border-hairline bg-canvas px-3 py-1.5 text-xs font-medium text-muted hover:border-red-200 hover:bg-red-50 hover:text-red-700"
            >
              <Trash2 className="h-3.5 w-3.5" strokeWidth={1.5} />
              <span>Delete</span>
            </button>
          )}

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-accent-hover"
          >
            <Check className="h-3.5 w-3.5" strokeWidth={1.5} />
            <span>Save</span>
          </button>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label
            htmlFor="snippet-trigger"
            className="block text-xs font-medium text-muted"
          >
            Trigger
          </label>
          <input
            id="snippet-trigger"
            type="text"
            value={trigger}
            onChange={(e) => {
              setTrigger(e.target.value);
              setError('');
            }}
            placeholder="/intro"
            className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 font-mono text-sm text-accent placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="snippet-title"
            className="block text-xs font-medium text-muted"
          >
            Title
          </label>
          <input
            id="snippet-title"
            type="text"
            value={title}
            onChange={(e) => {
              setTitle(e.target.value);
              setError('');
            }}
            placeholder="Professional Email Introduction"
            className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
          />
        </div>
      </div>

      <div className="mt-3 sm:max-w-[240px]">
        <label
          htmlFor="snippet-folder"
          className="block text-xs font-medium text-muted"
        >
          Folder
        </label>
        <select
          id="snippet-folder"
          value={folder}
          onChange={(e) => setFolder(e.target.value)}
          className="mt-1 w-full rounded-lg border border-hairline bg-surface px-3 py-2 text-sm text-ink focus:border-accent focus:bg-canvas focus:outline-none"
        >
          {folders.map((name) => (
            <option key={name} value={name}>
              {name}
            </option>
          ))}
        </select>
      </div>

      <div className="mt-3">
        <div className="flex items-center justify-between gap-2">
          <label
            htmlFor="snippet-body"
            className="block text-xs font-medium text-muted"
          >
            Expansion Body
          </label>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => insertVariable('{date}')}
              className="rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-ink hover:border-accent/40 hover:bg-accent-tint hover:text-accent"
            >
              {'{date}'}
            </button>
            <button
              type="button"
              onClick={() => insertVariable('{time}')}
              className="rounded border border-hairline bg-surface px-2 py-0.5 font-mono text-[11px] font-medium text-ink hover:border-accent/40 hover:bg-accent-tint hover:text-accent"
            >
              {'{time}'}
            </button>
          </div>
        </div>
        <textarea
          ref={bodyRef}
          id="snippet-body"
          rows={6}
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setError('');
          }}
          placeholder="Write the expanded text..."
          className="mt-1.5 w-full resize-y rounded-lg border border-hairline bg-surface px-3 py-2.5 text-sm leading-relaxed text-ink placeholder:text-muted focus:border-accent focus:bg-canvas focus:outline-none"
        />
      </div>

      {error && (
        <p role="alert" className="mt-2 text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </form>
  );
}
