import { createBrowserRouter, Navigate } from 'react-router-dom';
import { AppLayout } from './components/AppLayout';
import { RequireAuth } from './auth/RequireAuth';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { NotesPage } from './pages/NotesPage';
import { ChecklistPage } from './pages/ChecklistPage';
import { NoteDetailPage } from './pages/NoteDetailPage';
import { ChecklistDetailPage } from './pages/ChecklistDetailPage';


export const router = createBrowserRouter([
  { path: '/login', element: <LoginPage /> },
  { path: '/register', element: <RegisterPage /> },
  {
    path: '/',
    element: <RequireAuth><AppLayout /></RequireAuth>,
    children: [
      { index: true, element: <Navigate to="/notes" replace /> },
      { path: 'notes', element: <NotesPage /> },
      { path: 'checklist', element: <ChecklistPage /> },
      { path: 'notes/:id', element: <NoteDetailPage /> },
      { path: 'checklist/:id', element: <ChecklistDetailPage /> },
    ],
  },
]);