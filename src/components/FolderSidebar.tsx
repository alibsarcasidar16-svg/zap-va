import {
  Download,
  Folder,
  FolderPlus,
  Layers,
  Upload,
  X,
} from 'lucide-react';
import { useRef, useState } from 'react';

interface FolderSidebarProps {
  folders: string[];
  activeFolder: string;
  countsByFolder: Record<string, number>;
  totalCount: number;
  onSelectFolder: (folder: string) => void;
  onAddFolder: (name: string) => boolean;
  onExportJson: () => void;
  onImportJson: (rawText: string) => void;
}

export function FolderSidebar({
  folders,
  activeFolder,
  countsByFolder,
  totalCount,
  onSelectFolder,
  onAddFolder,
  onExportJson,
  onImportJson,
}: FolderSidebarProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [addingFolder, setAddingFolder] = useState(false);
  const [newFolderName, setNewFolderName] = useState('');

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newFolderName.trim();
    if (!trimmed) return;
    if (onAddFolder(trimmed)) {
      onSelectFolder(trimmed);
      setNewFolderName('');
      setAddingFolder(false);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        onImportJson(reader.result);
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  return (
    <aside className="flex w-full shrink-0 flex-col justify-between border-b border-hairline bg-surface lg:w-[220px] lg:border-b-0 lg:border-r">
      <div className="p-3">
        <div className="mb-2 flex items-center justify-between px-2">
          <span className="text-[11px] font-medium uppercase tracking-[0.06em] text-muted">
            Folders
          </span>
          <button
            type="button"
            onClick={() => setAddingFolder((prev) => !prev)}
            aria-label={addingFolder ? 'Cancel new folder' : 'Add folder'}
            className="rounded p-1 text-muted hover:bg-canvas hover:text-ink"
          >
            {addingFolder ? (
              <X className="h-3.5 w-3.5" strokeWidth={1.5} />
            ) : (
              <FolderPlus className="h-3.5 w-3.5" strokeWidth={1.5} />
            )}
          </button>
        </div>

        {addingFolder && (
          <form onSubmit={handleAddSubmit} className="mb-2 px-1">
            <input
              type="text"
              value={newFolderName}
              onChange={(e) => setNewFolderName(e.target.value)}
              placeholder="Folder name"
              className="w-full rounded-md border border-hairline bg-canvas px-2.5 py-1.5 text-xs text-ink placeholder:text-muted focus:border-accent focus:outline-none"
              autoFocus
            />
          </form>
        )}

        <nav
          aria-label="Folders"
          className="flex flex-wrap gap-1 lg:flex-col lg:space-y-0.5"
        >
          <button
            type="button"
            onClick={() => onSelectFolder('all')}
            className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium lg:w-full ${
              activeFolder === 'all'
                ? 'bg-accent-tint text-accent'
                : 'text-ink hover:bg-canvas'
            }`}
          >
            <span className="flex items-center gap-2">
              <Layers className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
              <span>All Snippets</span>
            </span>
            <span className="text-[11px] text-muted tabular-nums">
              {totalCount}
            </span>
          </button>

          {folders.map((folder) => {
            const isActive = activeFolder === folder;
            return (
              <button
                key={folder}
                type="button"
                onClick={() => onSelectFolder(folder)}
                className={`flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-medium lg:w-full ${
                  isActive
                    ? 'bg-accent-tint text-accent'
                    : 'text-ink hover:bg-canvas'
                }`}
              >
                <span className="flex min-w-0 items-center gap-2">
                  <Folder className="h-3.5 w-3.5 shrink-0" strokeWidth={1.5} />
                  <span className="truncate">{folder}</span>
                </span>
                <span className="text-[11px] text-muted tabular-nums">
                  {countsByFolder[folder] ?? 0}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="flex items-center gap-2 border-t border-hairline p-3 lg:flex-col lg:items-stretch lg:gap-1.5">
        <button
          type="button"
          onClick={onExportJson}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent lg:w-full"
        >
          <Download className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
          <span>Export JSON</span>
        </button>

        <button
          type="button"
          onClick={() => fileRef.current?.click()}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg border border-hairline bg-canvas px-3 py-2 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent lg:w-full"
        >
          <Upload className="h-3.5 w-3.5 text-muted" strokeWidth={1.5} />
          <span>Import JSON</span>
        </button>
        <input
          ref={fileRef}
          type="file"
          accept=".json,application/json"
          onChange={handleFileChange}
          className="hidden"
        />
      </div>
    </aside>
  );
}
