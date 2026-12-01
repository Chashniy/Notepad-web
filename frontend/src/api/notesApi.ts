import { apiFetch } from './client';
import type { Note, NoteSummary, NoteCreateDto } from '../types/note';

export const notesApi = {
  list: (q: string) =>
    apiFetch<NoteSummary[]>(`/api/notes?q=${encodeURIComponent(q)}`),
  get: (id: string) => apiFetch<Note>(`/api/notes/${id}`),
  create: (dto: NoteCreateDto) =>
    apiFetch<Note>('/api/notes', { method: 'POST', body: JSON.stringify(dto) }),
  update: (id: string, dto: NoteCreateDto) =>
    apiFetch<void>(`/api/notes/${id}`, { method: 'PUT', body: JSON.stringify(dto) }),
  remove: (id: string) =>
    apiFetch<void>(`/api/notes/${id}`, { method: 'DELETE' }),
};