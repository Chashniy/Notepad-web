
import { useEffect, useState } from 'react';
import { Plus, X } from 'lucide-react';
import { checklistApi } from '../api/checklistApi';
import type { ChecklistItem } from '../types/checklist';
import { useDebounce } from '../hooks/useDebounce';

export function ChecklistPage() {
  const [items, setItems] = useState<ChecklistItem[]>([]);
  const [q, setQ] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [creating, setCreating] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [saving, setSaving] = useState(false);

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
            ? { ...currentItem, isCompleted: !item.isCompleted }
            : currentItem
        )
      );
    } catch {
      setError('Не удалось изменить статус записи.');
    }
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
            >
              <label className="checklist-card__checkbox">
                <input
                  type="checkbox"
                  checked={item.isCompleted}
                  onChange={() => toggleCompletion(item)}
                />
              </label>

              <div className="checklist-card__body">
                <h3>{item.title}</h3>

                {item.content && (
                  <p>{item.content}</p>
                )}

                {item.notes.length > 0 && (
                  <span className="checklist-card__notes">
                    Прикреплено заметок: {item.notes.length}
                  </span>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
