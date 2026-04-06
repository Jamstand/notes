import type { Note } from '@notes/shared';

interface NoteListProps {
  notes: Note[];
  activeNoteId?: string;
  onSelect: (id: string) => void;
  loading?: boolean;
}

function notePreview(content: object | null): string {
  if (!content) return '';
  try {
    const doc = content as { content?: Array<{ type: string; content?: Array<{ text?: string }> }> };
    return (
      doc.content
        ?.flatMap((block) => block.content?.map((c) => c.text || '') || [])
        .join(' ')
        .slice(0, 100) || ''
    );
  } catch {
    return '';
  }
}

export default function NoteList({ notes, activeNoteId, onSelect, loading }: NoteListProps) {
  if (loading) {
    return (
      <div className="flex items-center justify-center h-32 text-gray-400 text-sm">Loading…</div>
    );
  }

  if (notes.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-48 text-gray-400">
        <span className="text-4xl mb-2">🗒️</span>
        <p className="text-sm">No notes yet</p>
      </div>
    );
  }

  return (
    <ul className="overflow-y-auto">
      {notes.map((note) => (
        <li
          key={note.id}
          onClick={() => onSelect(note.id)}
          className={`px-4 py-3 border-b border-gray-100 dark:border-gray-700 cursor-pointer transition ${
            activeNoteId === note.id
              ? 'bg-blue-50 dark:bg-blue-900/30 border-l-2 border-l-blue-500'
              : 'hover:bg-gray-50 dark:hover:bg-gray-700/50'
          }`}
        >
          <div className="flex items-center gap-1 mb-0.5">
            {note.isPinned && <span className="text-yellow-500 text-xs">📌</span>}
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100 truncate">{note.title || 'Untitled'}</p>
          </div>
          <p className="text-xs text-gray-400 dark:text-gray-500 truncate">{notePreview(note.content)}</p>
          <p className="text-xs text-gray-300 dark:text-gray-600 mt-0.5">
            {new Date(note.updatedAt).toLocaleDateString()}
          </p>
        </li>
      ))}
    </ul>
  );
}
