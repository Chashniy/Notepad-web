import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { notesApi } from '../api/notesApi';

export function NoteDetailPage() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!id) return;
    notesApi.get(id).then(n => {
      setTitle(n.title);
      setContent(n.content);
      setLoaded(true);
    });
  }, [id]);

  const save = async () => {
    if (!id) return;
    await notesApi.update(id, { title, content });
    navigate('/notes');
  };

  const remove = async () => {
    if (!id) return;
    await notesApi.remove(id);
    navigate('/notes');
  };

  if (!loaded) return <p className="muted page">Загрузка...</p>;

  return (
    <div className="page">
      <header className="page-header">
        <button className="btn-ghost" onClick={() => navigate('/notes')}>←</button>
        <button className="btn-ghost danger" onClick={remove}>Удалить</button>
        <button className="btn-primary" onClick={save}>Сохранить</button>
      </header>
      <input
        className="title-input"
        value={title}
        onChange={e => setTitle(e.target.value)}
        placeholder="Заголовок"
      />
      <textarea
        className="content-input"
        value={content}
        onChange={e => setContent(e.target.value)}
        placeholder="Текст записи..."
      />
    </div>
  );
}