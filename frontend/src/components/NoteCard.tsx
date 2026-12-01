import { Link } from 'react-router-dom';
import type { NoteSummary } from '../types/note';

export function NoteCard({ note }: { note: NoteSummary }) {
  return (
    <li className="note-card">
      <Link to={`/notes/${note.id}`}>
        <h3>{note.title || '(без названия)'}</h3>
        <time>{new Date(note.updatedAt).toLocaleString()}</time>
      </Link>
    </li>
  );
}