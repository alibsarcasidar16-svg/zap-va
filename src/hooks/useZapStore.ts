import { useCallback, useEffect, useRef, useState } from 'react';
import { createInitialSnippets, DEFAULT_FOLDERS } from '../config/seed';
import type { Snippet, ToastMessage, ZapPersistedState } from '../types/zap';

const STORAGE_KEY = 'zap_va_web_state_v2';
const STATE_VERSION = 1;

function createSeedState(): ZapPersistedState {
  return {
    version: STATE_VERSION,
    folders: [...DEFAULT_FOLDERS],
    snippets: createInitialSnippets(),
  };
}

function loadState(): ZapPersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createSeedState();
    const parsed = JSON.parse(raw) as Partial<ZapPersistedState>;
    if (
      parsed.version !== STATE_VERSION ||
      !Array.isArray(parsed.snippets) ||
      !Array.isArray(parsed.folders)
    ) {
      return createSeedState();
    }
    const folders =
      parsed.folders.length > 0 ? parsed.folders : [...DEFAULT_FOLDERS];
    return {
      version: STATE_VERSION,
      folders,
      snippets: parsed.snippets,
    };
  } catch {
    return createSeedState();
  }
}

export function useZapStore() {
  const [state, setState] = useState<ZapPersistedState>(loadState);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const snippetsRef = useRef(state.snippets);
  const foldersRef = useRef(state.folders);

  useEffect(() => {
    snippetsRef.current = state.snippets;
    foldersRef.current = state.folders;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors in restricted browsing modes.
    }
  }, [state]);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
      setToasts((prev) => [...prev, { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((item) => item.id !== id));
      }, 3200);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const createSnippet = useCallback(
    (input: {
      trigger: string;
      title: string;
      folder: string;
      body: string;
    }): Snippet => {
      const next: Snippet = {
        id: `sn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        trigger: input.trigger.trim(),
        title: input.title.trim(),
        folder: input.folder,
        body: input.body,
        usageCount: 0,
        updatedAt: new Date().toISOString(),
      };
      setState((prev) => ({
        ...prev,
        folders: prev.folders.includes(next.folder)
          ? prev.folders
          : [...prev.folders, next.folder],
        snippets: [next, ...prev.snippets],
      }));
      pushToast({
        tone: 'success',
        title: `Saved ${next.trigger}`,
        description: next.title,
      });
      return next;
    },
    [pushToast]
  );

  const updateSnippet = useCallback(
    (
      id: string,
      input: {
        trigger: string;
        title: string;
        folder: string;
        body: string;
      }
    ) => {
      setState((prev) => ({
        ...prev,
        folders: prev.folders.includes(input.folder)
          ? prev.folders
          : [...prev.folders, input.folder],
        snippets: prev.snippets.map((item) =>
          item.id === id
            ? {
                ...item,
                trigger: input.trigger.trim(),
                title: input.title.trim(),
                folder: input.folder,
                body: input.body,
                updatedAt: new Date().toISOString(),
              }
            : item
        ),
      }));
      pushToast({
        tone: 'success',
        title: `Updated ${input.trigger.trim()}`,
      });
    },
    [pushToast]
  );

  const deleteSnippet = useCallback(
    (id: string) => {
      const target = snippetsRef.current.find((s) => s.id === id);
      setState((prev) => ({
        ...prev,
        snippets: prev.snippets.filter((item) => item.id !== id),
      }));
      if (target) {
        pushToast({
          tone: 'default',
          title: `Deleted ${target.trigger}`,
        });
      }
    },
    [pushToast]
  );

  const incrementUsage = useCallback((id: string) => {
    setState((prev) => ({
      ...prev,
      snippets: prev.snippets.map((item) =>
        item.id === id ? { ...item, usageCount: item.usageCount + 1 } : item
      ),
    }));
  }, []);

  const addFolder = useCallback(
    (name: string): boolean => {
      const trimmed = name.trim();
      if (!trimmed || trimmed.toLowerCase() === 'all') return false;
      if (
        foldersRef.current.some((f) => f.toLowerCase() === trimmed.toLowerCase())
      ) {
        return false;
      }
      setState((prev) => {
        if (
          prev.folders.some((f) => f.toLowerCase() === trimmed.toLowerCase())
        ) {
          return prev;
        }
        return { ...prev, folders: [...prev.folders, trimmed] };
      });
      pushToast({ tone: 'success', title: `Folder added: ${trimmed}` });
      return true;
    },
    [pushToast]
  );

  const exportJson = useCallback(() => {
    const payload = JSON.stringify(state, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `zap-snippets-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    pushToast({
      tone: 'success',
      title: 'Backup exported',
      description: `${state.snippets.length} snippets saved as JSON.`,
    });
  }, [state, pushToast]);

  const importJson = useCallback(
    (rawText: string): boolean => {
      try {
        const parsed = JSON.parse(rawText) as Partial<ZapPersistedState>;
        if (!Array.isArray(parsed.snippets)) {
          pushToast({
            tone: 'danger',
            title: 'Invalid backup file',
            description: 'Expected a Zap JSON export with a snippets array.',
          });
          return false;
        }

        const seenTriggers = new Set<string>();
        const validSnippets: Snippet[] = [];
        for (const s of parsed.snippets) {
          if (
            typeof s !== 'object' ||
            s === null ||
            typeof s.trigger !== 'string' ||
            typeof s.title !== 'string' ||
            typeof s.body !== 'string'
          ) {
            continue;
          }
          const cleanTrigger = s.trigger.trim();
          if (!cleanTrigger || /\s/.test(cleanTrigger)) {
            continue;
          }
          const trigKey = cleanTrigger.toLowerCase();
          if (seenTriggers.has(trigKey)) {
            continue;
          }
          seenTriggers.add(trigKey);
          validSnippets.push({
            id:
              typeof s.id === 'string' && s.id.trim()
                ? s.id.trim()
                : `sn-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            trigger: cleanTrigger,
            title: s.title.trim() || cleanTrigger,
            folder:
              typeof s.folder === 'string' &&
              s.folder.trim() &&
              s.folder.trim().toLowerCase() !== 'all'
                ? s.folder.trim()
                : DEFAULT_FOLDERS[0],
            body: s.body,
            usageCount:
              typeof s.usageCount === 'number' && Number.isFinite(s.usageCount) && s.usageCount >= 0
                ? s.usageCount
                : 0,
            updatedAt:
              typeof s.updatedAt === 'string'
                ? s.updatedAt
                : new Date().toISOString(),
          });
        }

        const folderSet = new Set<string>(
          Array.isArray(parsed.folders) ? parsed.folders : DEFAULT_FOLDERS
        );
        for (const s of validSnippets) {
          folderSet.add(s.folder);
        }

        setState({
          version: STATE_VERSION,
          folders: Array.from(folderSet),
          snippets: validSnippets,
        });
        pushToast({
          tone: 'success',
          title: 'Backup imported',
          description: `Loaded ${validSnippets.length} snippets.`,
        });
        return true;
      } catch {
        pushToast({
          tone: 'danger',
          title: 'Could not read JSON file',
          description: 'Please verify the file format and try again.',
        });
        return false;
      }
    },
    [pushToast]
  );

  const resetDemoData = useCallback(() => {
    const fresh = createSeedState();
    setState(fresh);
    pushToast({
      tone: 'default',
      title: 'Demo data restored',
      description: 'Reloaded 8 default shortcuts across 3 folders.',
    });
    return fresh;
  }, [pushToast]);

  return {
    folders: state.folders,
    snippets: state.snippets,
    toasts,
    pushToast,
    dismissToast,
    createSnippet,
    updateSnippet,
    deleteSnippet,
    incrementUsage,
    addFolder,
    exportJson,
    importJson,
    resetDemoData,
  };
}
