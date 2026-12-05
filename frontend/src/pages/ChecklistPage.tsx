
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  X,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

import { checklistApi } from '../api/checklistApi';
import type { ChecklistItem } from '../types/checklist';
import { useDebounce } from '../hooks/useDebounce';

export function ChecklistPage() {
  const navigate = useNavigate();

  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

  const [expandedItems, setExpandedItems] = useState<Set<string>>(
    new Set()
  );

  const debouncedQ = useDebounce(q);

  useEffect(() => {
    let cancelled = false;

    setLoading(true);
    setError('');

    checklistApi.list(debouncedQ)
      .then(data => {
        if (!cancelled) setItems(data);
      })
      .catch(() => {
        if (!cancelled) setError('Не удалось загрузить чеклист.');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [debouncedQ]);

  const createItem = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!title.trim() || saving) return;

    setSaving(true);
    setError('');

    try {
      const item = await checklistApi.create({
        title: title.trim(),
        content,
      });

      setItems(current => [item, ...current]);
      setTitle('');
      setContent('');
      setCreating(false);
    } catch {
      setError('Не удалось создать запись.');
    } finally {
      setSaving(false);
    }
  };

  const toggleCompletion = async (item: ChecklistItem) => {
    setError('');

    try {
      await checklistApi.setCompletion(item.id, !item.isCompleted);

      setItems(current =>
        current.map(currentItem =>
          currentItem.id === item.id
            ? {
                ...currentItem,
                isCompleted: !item.isCompleted,
              }
            : currentItem
        )
      );
    } catch {
      setError('Не удалось изменить статус записи.');
    }
  };

  const toggleExpanded = (itemId: string) => {
    setExpandedItems(current => {
      const next = new Set(current);

      if (next.has(itemId)) {
        next.delete(itemId);
      } else {
        next.add(itemId);
      }

      return next;
    });
  };

  return (
    <main className="page checklist-page">
      <header className="page-header">
        <h1>Чеклист</h1>

        <button
          type="button"
          className="btn-primary"
          onClick={() => setCreating(value => !value)}
          aria-label={creating ? 'Закрыть форму' : 'Добавить запись'}
        >
          {creating ? <X size={18} /> : <Plus size={18} />}
        </button>
      </header>

      <input
        className="search-input"
        value={q}
        onChange={event => setQ(event.target.value)}
        placeholder="Поиск по чеклисту..."
      />

      {creating && (
        <form className="checklist-create" onSubmit={createItem}>
          <input
            className="title-input"
            value={title}
            onChange={event => setTitle(event.target.value)}
            placeholder="Название"
            maxLength={200}
            required
            autoFocus
          />

          <textarea
            className="content-input"
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder="Описание..."
          />

          <div className="checklist-create__actions">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => setCreating(false)}
              disabled={saving}
            >
              Отмена
            </button>

            <button
              type="submit"
              className="btn-primary"
              disabled={saving || !title.trim()}
            >
              {saving ? 'Создание...' : 'Создать'}
            </button>
          </div>
        </form>
      )}

      {error && <p className="error">{error}</p>}

      {loading ? (
        <p className="muted">Загрузка...</p>
      ) : items.length === 0 ? (
        <p className="muted">
          {q ? 'Ничего не найдено' : 'Записей пока нет'}
        </p>
      ) : (
        <ul className="checklist-list">
          {items.map(item => (
            <li
              key={item.id}
              className={`checklist-card ${
                item.isCompleted ? 'checklist-card--completed' : ''
              }`}
              onClick={() => navigate(`/checklist/${item.id}`)}
            >
              <label
                className="checklist-card__checkbox"
                onClick={event => event.stopPropagation()}
              >
                <input
                  type="checkbox"
                  checked={item.isCompleted}
                  onClick={event => event.stopPropagation()}
                  onChange={() => toggleCompletion(item)}
                />
              </label>

              <div className="checklist-card__body">
                <h3>{item.title}</h3>

                {item.content && (
                  <p>{item.content}</p>
                )}

                {item.notes.length > 0 && (
                  <div className="checklist-card__attachments">
                    <button
                      type="button"
                      className="checklist-card__expand"
                      onClick={event => {
                        event.stopPropagation();
                        toggleExpanded(item.id);
                      }}
                      aria-expanded={expandedItems.has(item.id)}
                    >
                      {expandedItems.has(item.id) ? (
                        <ChevronUp size={16} />
                      ) : (
                        <ChevronDown size={16} />
                      )}

                      Прикреплено заметок: {item.notes.length}
                    </button>

                    {expandedItems.has(item.id) && (
                      <div className="checklist-card__attached-list">
                        {item.notes.map(note => (
                          <article
                            key={note.id}
                            className="checklist-card__attached-note"
                          >
                            <h4>
                              {note.title || '(без названия)'}
                            </h4>

                            <p>
                              {note.content || 'Заметка пуста.'}
                            </p>
                          </article>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
