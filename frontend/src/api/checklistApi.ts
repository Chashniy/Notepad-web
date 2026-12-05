
import { apiFetch } from './client';
import type {
  ChecklistItem,
  ChecklistItemCreateDto,
} from '../types/checklist';

export const checklistApi = {
  list: (q = '') =>
    apiFetch<ChecklistItem[]>(
      `/api/checklist?q=${encodeURIComponent(q)}`
    ),

  get: (id: string) =>
    apiFetch<ChecklistItem>(`/api/checklist/${id}`),

  create: (dto: ChecklistItemCreateDto) =>
    apiFetch<ChecklistItem>('/api/checklist', {
      method: 'POST',
      body: JSON.stringify(dto),
    }),

  update: (id: string, dto: ChecklistItemCreateDto) =>
    apiFetch<void>(`/api/checklist/${id}`, {
      method: 'PUT',
      body: JSON.stringify(dto),
    }),

  remove: (id: string) =>
    apiFetch<void>(`/api/checklist/${id}`, {
      method: 'DELETE',
    }),

  setCompletion: (id: string, isCompleted: boolean) =>
    apiFetch<void>(`/api/checklist/${id}/complete`, {
      method: 'PATCH',
      body: JSON.stringify({ isCompleted }),
    }),

  attachNote: (itemId: string, noteId: string) =>
    apiFetch<void>(`/api/checklist/${itemId}/notes/${noteId}`, {
      method: 'POST',
    }),

  detachNote: (itemId: string, noteId: string) =>
    apiFetch<void>(`/api/checklist/${itemId}/notes/${noteId}`, {
      method: 'DELETE',
    }),
};
