import { useNavigate } from 'react-router-dom';
import { useNotes, useRestoreNote, useDeleteNotePermanent } from '../hooks/useNotes';
import { useUiStore } from '../store/ui';
import { useEffect } from 'react';

export default function TrashPage() {
  const navigate = useNavigate();
  const darkMode = useUiStore((s) => s.darkMode);
  const { data: notes = [], isLoading } = useNotes({ trashed: true });
  const restoreNote = useRestoreNote();
  const deleteNote = useDeleteNotePermanent();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 p-8">
      <div className="max-w-2xl mx-auto">
        <div className="flex items-center gap-3 mb-6">
          <button onClick={() => navigate('/notes')} className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200">
            ← Back
          </button>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Trash</h1>
        </div>

        {isLoading && <p className="text-gray-400 text-sm">Loading…</p>}

        {!isLoading && notes.length === 0 && (
          <div className="text-center py-16 text-gray-400">
            <span className="text-5xl">🗑️</span>
            <p className="mt-3">Trash is empty</p>
          </div>
        )}

        <ul className="space-y-2">
          {notes.map((note) => (
            <li
              key={note.id}
              className="flex items-center justify-between bg-white dark:bg-gray-800 rounded-xl px-4 py-3 shadow-sm"
            >
              <span className="text-sm text-gray-800 dark:text-gray-200">{note.title || 'Untitled'}</span>
              <div className="flex gap-2">
                <button
                  onClick={() => restoreNote.mutate(note.id)}
                  className="text-xs text-blue-600 hover:underline"
                >
                  Restore
                </button>
                <button
                  onClick={() => deleteNote.mutate(note.id)}
                  className="text-xs text-red-500 hover:underline"
                >
                  Delete forever
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
