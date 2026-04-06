import { useEffect, useCallback, useState } from 'react';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import TaskList from '@tiptap/extension-task-list';
import TaskItem from '@tiptap/extension-task-item';
import type { Note } from '@notes/shared';
import { useUpdateNote, useTrashNote, useUpdateNoteTags } from '../hooks/useNotes';
import { useNotebooks } from '../hooks/useNotebooks';
import { useTags, useCreateTag } from '../hooks/useTags';
import { useNavigate } from 'react-router-dom';

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function debounce<T extends (...args: any[]) => void>(fn: T, ms: number): T {
  let timer: ReturnType<typeof setTimeout>;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  return ((...args: any[]) => {
    clearTimeout(timer);
    timer = setTimeout(() => fn(...args), ms);
  }) as T;
}

interface NoteEditorProps {
  note: Note;
}

export default function NoteEditor({ note }: NoteEditorProps) {
  const updateNote = useUpdateNote();
  const trashNote = useTrashNote();
  const updateTags = useUpdateNoteTags();
  const createTag = useCreateTag();
  const { data: notebooks = [] } = useNotebooks();
  const { data: allTags = [] } = useTags();
  const navigate = useNavigate();

  const [title, setTitle] = useState(note.title);
  const [tagInput, setTagInput] = useState('');
  const [wordCount, setWordCount] = useState(0);

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const saveContent = useCallback(
    debounce((id: string, content: object) => {
      updateNote.mutate({ id, payload: { content } });
    }, 800),
    [],
  );

  // eslint-disable-next-line react-hooks/exhaustive-deps
  const saveTitle = useCallback(
    debounce((id: string, t: string) => {
      updateNote.mutate({ id, payload: { title: t } });
    }, 600),
    [],
  );

  const editor = useEditor({
    extensions: [
      StarterKit,
      TaskList,
      TaskItem.configure({ nested: true }),
    ],
    content: (note.content as object) || '',
    onUpdate({ editor }) {
      const json = editor.getJSON();
      const text = editor.getText();
      setWordCount(text.trim() ? text.trim().split(/\s+/).length : 0);
      saveContent(note.id, json);
    },
  });

  useEffect(() => {
    if (editor && note.content) {
      const current = JSON.stringify(editor.getJSON());
      const incoming = JSON.stringify(note.content);
      if (current !== incoming) editor.commands.setContent(note.content as object);
    }
    setTitle(note.title);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [note.id]);

  async function handleAddTag(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key !== 'Enter') return;
    const name = tagInput.trim();
    if (!name) return;
    let tag = allTags.find((t) => t.name.toLowerCase() === name.toLowerCase());
    if (!tag) {
      tag = await createTag.mutateAsync(name);
    }
    const currentIds = note.tags?.map((t) => t.id) || [];
    if (!currentIds.includes(tag.id)) {
      await updateTags.mutateAsync({ id: note.id, tagIds: [...currentIds, tag.id] });
    }
    setTagInput('');
  }

  async function handleRemoveTag(tagId: string) {
    const currentIds = note.tags?.map((t) => t.id).filter((id) => id !== tagId) || [];
    await updateTags.mutateAsync({ id: note.id, tagIds: currentIds });
  }

  async function handleTrash() {
    await trashNote.mutateAsync(note.id);
    navigate('/notes');
  }

  function handleTogglePin() {
    updateNote.mutate({ id: note.id, payload: { isPinned: !note.isPinned } });
  }

  function handleNotebookChange(notebookId: string) {
    updateNote.mutate({ id: note.id, payload: { notebookId: notebookId || null } });
  }

  const toolbarBtn = (active: boolean, onClick: () => void, label: string) => (
    <button
      onClick={onClick}
      title={label}
      className={`px-2 py-1 rounded text-sm transition ${
        active
          ? 'bg-gray-200 dark:bg-gray-600 text-gray-900 dark:text-white'
          : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col h-full bg-white dark:bg-gray-900">
      {/* Note header */}
      <div className="flex items-center gap-2 px-6 pt-5 pb-2 border-b border-gray-100 dark:border-gray-700">
        <input
          value={title}
          onChange={(e) => { setTitle(e.target.value); saveTitle(note.id, e.target.value); }}
          placeholder="Untitled"
          className="flex-1 text-2xl font-bold bg-transparent text-gray-900 dark:text-white placeholder-gray-300 dark:placeholder-gray-600 outline-none"
        />
        <button onClick={handleTogglePin} title={note.isPinned ? 'Unpin' : 'Pin'} className="text-lg opacity-60 hover:opacity-100">
          📌
        </button>
        <button onClick={handleTrash} title="Move to trash" className="text-lg opacity-60 hover:opacity-100 hover:text-red-500">
          🗑️
        </button>
      </div>

      {/* Metadata row */}
      <div className="flex items-center gap-3 px-6 py-2 border-b border-gray-100 dark:border-gray-700">
        <select
          value={note.notebookId || ''}
          onChange={(e) => handleNotebookChange(e.target.value)}
          className="text-xs border border-gray-200 dark:border-gray-600 rounded-lg px-2 py-1 bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300"
        >
          <option value="">No notebook</option>
          {notebooks.map((nb) => <option key={nb.id} value={nb.id}>{nb.title}</option>)}
        </select>

        <div className="flex flex-wrap items-center gap-1">
          {note.tags?.map((tag) => (
            <span
              key={tag.id}
              className="text-xs bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 px-2 py-0.5 rounded-full flex items-center gap-1"
            >
              {tag.name}
              <button onClick={() => handleRemoveTag(tag.id)} className="hover:text-red-500">×</button>
            </span>
          ))}
          <input
            value={tagInput}
            onChange={(e) => setTagInput(e.target.value)}
            onKeyDown={handleAddTag}
            placeholder="Add tag…"
            className="text-xs border border-dashed border-gray-300 dark:border-gray-600 rounded-full px-2 py-0.5 bg-transparent text-gray-500 dark:text-gray-400 w-20 outline-none focus:border-blue-400"
          />
        </div>

        <span className="ml-auto text-xs text-gray-400 dark:text-gray-500">{wordCount} words</span>
        {updateNote.isPending && <span className="text-xs text-gray-400 dark:text-gray-500">Saving…</span>}
      </div>

      {/* Toolbar */}
      {editor && (
        <div className="flex items-center gap-1 px-6 py-1.5 border-b border-gray-100 dark:border-gray-700 flex-wrap">
          {toolbarBtn(editor.isActive('bold'), () => editor.chain().focus().toggleBold().run(), 'B')}
          {toolbarBtn(editor.isActive('italic'), () => editor.chain().focus().toggleItalic().run(), 'I')}
          {toolbarBtn(editor.isActive('strike'), () => editor.chain().focus().toggleStrike().run(), 'S')}
          {toolbarBtn(editor.isActive('code'), () => editor.chain().focus().toggleCode().run(), '`')}
          <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />
          {toolbarBtn(editor.isActive('heading', { level: 1 }), () => editor.chain().focus().toggleHeading({ level: 1 }).run(), 'H1')}
          {toolbarBtn(editor.isActive('heading', { level: 2 }), () => editor.chain().focus().toggleHeading({ level: 2 }).run(), 'H2')}
          {toolbarBtn(editor.isActive('heading', { level: 3 }), () => editor.chain().focus().toggleHeading({ level: 3 }).run(), 'H3')}
          <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />
          {toolbarBtn(editor.isActive('bulletList'), () => editor.chain().focus().toggleBulletList().run(), '• List')}
          {toolbarBtn(editor.isActive('orderedList'), () => editor.chain().focus().toggleOrderedList().run(), '1. List')}
          {toolbarBtn(editor.isActive('taskList'), () => editor.chain().focus().toggleTaskList().run(), '☐ Tasks')}
          <span className="w-px h-4 bg-gray-200 dark:bg-gray-700 mx-1" />
          {toolbarBtn(editor.isActive('codeBlock'), () => editor.chain().focus().toggleCodeBlock().run(), 'Code')}
          {toolbarBtn(editor.isActive('blockquote'), () => editor.chain().focus().toggleBlockquote().run(), '"')}
        </div>
      )}

      {/* Editor */}
      <div className="flex-1 overflow-y-auto px-6 py-4">
        <EditorContent
          editor={editor}
          className="prose prose-sm dark:prose-invert max-w-none min-h-full text-gray-800 dark:text-gray-200"
        />
      </div>
    </div>
  );
}
