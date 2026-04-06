import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useNotebooks, useCreateNotebook, useDeleteNotebook } from '../hooks/useNotebooks';
import { useTags } from '../hooks/useTags';
import { useAuthStore } from '../store/auth';
import { useUiStore } from '../store/ui';
import { logout as apiLogout } from '../api/auth';

interface SidebarProps {
  activeNotebookId?: string;
  activeTagId?: string;
  onSelectNotebook: (id: string | undefined) => void;
  onSelectTag: (id: string | undefined) => void;
  view: 'all' | 'trash';
  onSetView: (v: 'all' | 'trash') => void;
}

export default function Sidebar({ activeNotebookId, activeTagId, onSelectNotebook, onSelectTag, view, onSetView }: SidebarProps) {
  const { data: notebooks = [] } = useNotebooks();
  const { data: tags = [] } = useTags();
  const createNotebook = useCreateNotebook();
  const deleteNotebook = useDeleteNotebook();
  const { user, refreshToken, logout } = useAuthStore((s) => ({
    user: s.user,
    refreshToken: s.refreshToken,
    logout: s.logout,
  }));
  const toggleDark = useUiStore((s) => s.toggleDarkMode);
  const darkMode = useUiStore((s) => s.darkMode);
  const navigate = useNavigate();
  const [newNotebookName, setNewNotebookName] = useState('');
  const [addingNotebook, setAddingNotebook] = useState(false);

  async function handleLogout() {
    if (refreshToken) await apiLogout(refreshToken).catch(() => {});
    logout();
    navigate('/login');
  }

  function handleCreateNotebook(e: React.FormEvent) {
    e.preventDefault();
    if (!newNotebookName.trim()) return;
    createNotebook.mutate(newNotebookName.trim());
    setNewNotebookName('');
    setAddingNotebook(false);
  }

  const itemClass = (active: boolean) =>
    `flex items-center gap-2 px-3 py-1.5 rounded-lg text-sm cursor-pointer transition ${
      active
        ? 'bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 font-medium'
        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
    }`;

  return (
    <aside className="w-60 shrink-0 h-full flex flex-col bg-gray-50 dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <span className="font-bold text-lg text-gray-900 dark:text-white">📝 Notes</span>
      </div>

      <nav className="flex-1 overflow-y-auto p-3 space-y-1">
        <div
          className={itemClass(view === 'all' && !activeNotebookId && !activeTagId)}
          onClick={() => { onSetView('all'); onSelectNotebook(undefined); onSelectTag(undefined); }}
        >
          <span>🗒️</span> All Notes
        </div>
        <div
          className={itemClass(view === 'trash')}
          onClick={() => { onSetView('trash'); onSelectNotebook(undefined); onSelectTag(undefined); navigate('/trash'); }}
        >
          <span>🗑️</span> Trash
        </div>

        <div className="pt-3">
          <div className="flex items-center justify-between px-3 pb-1">
            <span className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider">Notebooks</span>
            <button
              onClick={() => setAddingNotebook(true)}
              className="text-gray-400 hover:text-gray-700 dark:hover:text-gray-200 text-lg leading-none"
              title="New notebook"
            >+</button>
          </div>
          {addingNotebook && (
            <form onSubmit={handleCreateNotebook} className="px-3 pb-2">
              <input
                autoFocus
                value={newNotebookName}
                onChange={(e) => setNewNotebookName(e.target.value)}
                onBlur={() => setAddingNotebook(false)}
                placeholder="Notebook name"
                className="w-full text-sm border border-gray-300 dark:border-gray-600 rounded px-2 py-1 bg-white dark:bg-gray-700 dark:text-white"
              />
            </form>
          )}
          {notebooks.map((nb) => (
            <div key={nb.id} className="group flex items-center">
              <div
                className={`flex-1 ${itemClass(activeNotebookId === nb.id)}`}
                onClick={() => { onSetView('all'); onSelectTag(undefined); onSelectNotebook(nb.id); }}
              >
                <span>📓</span> {nb.title}
              </div>
              <button
                onClick={() => deleteNotebook.mutate(nb.id)}
                className="invisible group-hover:visible text-gray-400 hover:text-red-500 px-1 text-xs"
                title="Delete notebook"
              >✕</button>
            </div>
          ))}
        </div>

        {tags.length > 0 && (
          <div className="pt-3">
            <div className="px-3 pb-1">
              <span className="text-xs font-semibold uppercase text-gray-400 dark:text-gray-500 tracking-wider">Tags</span>
            </div>
            {tags.map((tag) => (
              <div
                key={tag.id}
                className={itemClass(activeTagId === tag.id)}
                onClick={() => { onSetView('all'); onSelectNotebook(undefined); onSelectTag(tag.id); }}
              >
                <span className="text-xs bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 px-1.5 py-0.5 rounded-full">
                  {tag.name}
                </span>
              </div>
            ))}
          </div>
        )}
      </nav>

      <div className="p-3 border-t border-gray-200 dark:border-gray-700 space-y-1">
        <button onClick={toggleDark} className="w-full text-left text-sm text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
          {darkMode ? '☀️ Light mode' : '🌙 Dark mode'}
        </button>
        <div className="text-xs text-gray-400 dark:text-gray-500 px-3 truncate">{user?.email}</div>
        <button onClick={handleLogout} className="w-full text-left text-sm text-gray-600 dark:text-gray-400 px-3 py-1.5 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700">
          Sign out
        </button>
      </div>
    </aside>
  );
}
