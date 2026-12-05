
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus } from 'lucide-react';

import { notesApi } from '../api/notesApi';
import type { NoteSummary } from '../types/note';
import { SearchInput } from '../components/SearchInput';
import { NoteCard } from '../components/NoteCard';
import { useDebounce } from '../hooks/useDebounce';

export function NotesPage() {
  const [notes, setNotes] = useState<NoteSummary[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);

  const debouncedQ = useDebounce(q);
  const navigate = useNavigate();

  useEffect(() => {
    let cancelled = false;

    setLoading(true);

    notesApi.list(debouncedQ)
      .then(data => {
        if (!cancelled) setNotes(data);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQ]);

  const create = async () => {
    const note = await notesApi.create({
      title: 'Новая запись',
      content: '',
    });

    navigate(`/notes/${note.id}`);
  };

  return (
    <div className="page">
      <header className="page-header">
        <h1>Блокнот</h1>

        <button
          type="button"
          className="btn-primary"
          onClick={create}
          aria-label="Создать заметку"
        >
          <Plus size={18} />
        </button>
      </header>

      <SearchInput
        value={q}
        onChange={setQ}
        placeholder="Поиск записей..."
      />

      {loading ? (
        <p className="muted">Загрузка...</p>
      ) : notes.length === 0 ? (
        <p className="muted">Записей нет</p>
      ) : (
        <ul className="note-list">
          {notes.map(note => (
            <NoteCard key={note.id} note={note} />
          ))}
        </ul>
      )}
    </div>
  );
}
