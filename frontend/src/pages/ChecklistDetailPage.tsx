
import { useEffect, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Link2,
  Pencil,
  Plus,
  Trash2,
  X,
} from 'lucide-react';

import { checklistApi } from '../api/checklistApi';
import { notesApi } from '../api/notesApi';
import type { ChecklistItem } from '../types/checklist';
import type { NoteSummary } from '../types/note';

export function ChecklistDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();

  const [item, setItem] = useState<ChecklistItem | null>(null);
  const [availableNotes, setAvailableNotes] = useState<NoteSummary[]>([]);

  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [workingNoteId, setWorkingNoteId] = useState('');
  const [showNotePicker, setShowNotePicker] = useState(false);
  const [error, setError] = useState('');

  const loadItem = async () => {
    if (!id) return;

    const data = await checklistApi.get(id);

    setItem(data);
    setTitle(data.title);
    setContent(data.content);
  };

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      try {
        const [itemData, notesData] = await Promise.all([
          checklistApi.get(id!),
          notesApi.list(''),
        ]);

        if (cancelled) return;

        setItem(itemData);
        setTitle(itemData.title);
        setContent(itemData.content);
        setAvailableNotes(notesData);
      } catch {
        if (!cancelled) {
          setError('Не удалось загрузить запись.');
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    if (id) load();

    return () => {
      cancelled = true;
    };
  }, [id]);

  const save = async (event: FormEvent) => {
    event.preventDefault();

    if (!id || !title.trim() || saving) return;

    setSaving(true);
    setError('');

    try {
      await checklistApi.update(id, {
        title: title.trim(),
        content,
      });

      navigate('/checklist');
    } catch {
      setError('Не удалось сохранить запись.');
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (!id || !window.confirm('Удалить эту запись чеклиста?')) return;

    try {
      await checklistApi.remove(id);
      navigate('/checklist');
    } catch {
      setError('Не удалось удалить запись.');
    }
  };

  const attachNote = async (noteId: string) => {
    if (!id || !item || workingNoteId) return;

    setWorkingNoteId(noteId);
    setError('');

    try {
      await checklistApi.attachNote(id, noteId);
      await loadItem();
    } catch {
      setError('Не удалось прикрепить заметку.');
    } finally {
      setWorkingNoteId('');
    }
  };

  const detachNote = async (noteId: string) => {
    if (!id || workingNoteId) return;

    setWorkingNoteId(noteId);
    setError('');

    try {
      await checklistApi.detachNote(id, noteId);
      await loadItem();
    } catch {
      setError('Не удалось открепить заметку.');
    } finally {
      setWorkingNoteId('');
    }
  };

  if (loading) {
    return <p className="muted page">Загрузка...</p>;
  }

  if (!item) {
    return (
      <main className="page">
        <p className="error">{error || 'Запись не найдена.'}</p>
        <button className="btn-ghost" onClick={() => navigate('/checklist')}>
          Вернуться к чеклисту
        </button>
      </main>
    );
  }

  const attachedIds = new Set(item.notes.map(note => note.id));
  const unattachedNotes = availableNotes.filter(
    note => !attachedIds.has(note.id)
  );

  return (
    <main className="page checklist-detail">
      <header className="page-header">
        <button
          type="button"
          className="btn-ghost"
          onClick={() => navigate('/checklist')}
          aria-label="Назад"
        >
          <ArrowLeft size={18} />
        </button>

        <button
          type="button"
          className="btn-ghost danger"
          onClick={remove}
        >
          <Trash2 size={18} />
          Удалить
        </button>

        <button
          type="submit"
          form="checklist-detail-form"
          className="btn-primary"
          disabled={saving || !title.trim()}
        >
          {saving ? 'Сохранение...' : 'Сохранить'}
        </button>
      </header>

      {error && <p className="error">{error}</p>}

      <form id="checklist-detail-form" onSubmit={save}>
        <input
          className="title-input"
          value={title}
          onChange={event => setTitle(event.target.value)}
          placeholder="Название"
          maxLength={200}
          required
        />

        <textarea
          className="content-input"
          value={content}
          onChange={event => setContent(event.target.value)}
          placeholder="Текст записи..."
        />
      </form>

      <section className="checklist-attachments">
        <header className="checklist-attachments__header">
          <div>
            <h2>Прикреплённые заметки</h2>
            <span className="muted">
              {item.notes.length} из 4
            </span>
          </div>

          {item.notes.length < 4 && (
            <button
              type="button"
              className="btn-primary"
              onClick={() => setShowNotePicker(value => !value)}
            >
              {showNotePicker ? <X size={18} /> : <Plus size={18} />}
              {showNotePicker ? 'Закрыть' : 'Прикрепить'}
            </button>
          )}
        </header>

        {showNotePicker && item.notes.length < 4 && (
          <div className="checklist-note-picker">
            <h3>Выбери заметку из блокнота</h3>

            {unattachedNotes.length === 0 ? (
              <p className="muted">Нет доступных заметок.</p>
            ) : (
              <ul>
                {unattachedNotes.map(note => (
                  <li key={note.id}>
                    <span>{note.title || '(без названия)'}</span>

                    <button
                      type="button"
                      className="btn-ghost"
                      disabled={!!workingNoteId}
                      onClick={() => attachNote(note.id)}
                    >
                      <Link2 size={16} />
                      Прикрепить
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}

        {item.notes.length === 0 ? (
          <p className="muted">
            К этой записи пока ничего не прикреплено.
          </p>
        ) : (
          <div className="checklist-attached-notes">
            {item.notes.map(note => (
              <article className="checklist-attached-note" key={note.id}>
                <header>
                  <h3>{note.title || '(без названия)'}</h3>

                  <div className="checklist-attached-note__actions">
                    <Link
                      to={`/notes/${note.id}`}
                      className="btn-ghost"
                      title="Открыть в блокноте"
                      aria-label="Открыть заметку в блокноте"
                    >
                      <Pencil size={16} />
                    </Link>

                    <button
                      type="button"
                      className="btn-ghost danger"
                      title="Открепить заметку"
                      aria-label="Открепить заметку"
                      disabled={!!workingNoteId}
                      onClick={() => detachNote(note.id)}
                    >
                      <X size={16} />
                    </button>
                  </div>
                </header>

                <p>{note.content || 'Заметка пуста.'}</p>

                <time>
                  Обновлено: {new Date(note.updatedAt).toLocaleString()}
                </time>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
