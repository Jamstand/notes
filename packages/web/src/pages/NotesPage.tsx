import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar';
import NoteList from '../components/NoteList';
import NoteEditor from '../components/NoteEditor';
import SearchBar from '../components/SearchBar';
import { useNotes, useCreateNote, useNote } from '../hooks/useNotes';
import type { Note } from '@notes/shared';
import { useUiStore } from '../store/ui';

export default function NotesPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const darkMode = useUiStore((s) => s.darkMode);

  const [activeNotebookId, setActiveNotebookId] = useState<string | undefined>();
  const [activeTagId, setActiveTagId] = useState<string | undefined>();
  const [view, setView] = useState<'all' | 'trash'>('all');

  const { data: notes = [], isLoading } = useNotes({
    notebookId: activeNotebookId,
    tagId: activeTagId,
    trashed: view === 'trash',
  });

  const { data: activeNote } = useNote(id);
  const createNote = useCreateNote();

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode);
  }, [darkMode]);

  // Auto-select first note
  useEffect(() => {
    if (!id && notes.length > 0) navigate(`/notes/${notes[0].id}`, { replace: true });
  }, [id, notes, navigate]);

  const handleNewNote = useCallback(async () => {
    const note = await createNote.mutateAsync({ notebookId: activeNotebookId });
    navigate(`/notes/${note.id}`);
  }, [activeNotebookId, createNote, navigate]);

  // Keyboard shortcut: Ctrl+N
  useEffect(() => {
    function handler(e: KeyboardEvent) {
      if ((e.ctrlKey || e.metaKey) && e.key === 'n') {
        e.preventDefault();
        handleNewNote();
      }
    }
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [handleNewNote]);

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-gray-900">
      <Sidebar
        activeNotebookId={activeNotebookId}
        activeTagId={activeTagId}
        onSelectNotebook={setActiveNotebookId}
        onSelectTag={setActiveTagId}
        view={view}
        onSetView={setView}
      />

      {/* Note list panel */}
      <div className="w-72 shrink-0 flex flex-col border-r border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900">
        <div className="p-3 border-b border-gray-100 dark:border-gray-700 space-y-2">
          <SearchBar onSelect={(note: Note) => navigate(`/notes/${note.id}`)} />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 dark:text-gray-500">{notes.length} notes</span>
            <button
              onClick={handleNewNote}
              className="text-xs bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded-lg font-medium transition"
              title="New note (Ctrl+N)"
            >
              + New
            </button>
          </div>
        </div>
        <NoteList
          notes={notes}
          activeNoteId={id}
          onSelect={(noteId) => navigate(`/notes/${noteId}`)}
          loading={isLoading}
        />
      </div>

      {/* Editor panel */}
      <div className="flex-1 overflow-hidden">
        {activeNote ? (
          <NoteEditor key={activeNote.id} note={activeNote} />
        ) : (
          <div className="flex flex-col items-center justify-center h-full text-gray-400 dark:text-gray-600">
            <span className="text-6xl mb-4">✍️</span>
            <p className="text-lg font-medium">Select a note or create one</p>
            <p className="text-sm mt-1">Press Ctrl+N to create a new note</p>
          </div>
        )}
      </div>
    </div>
  );
}
