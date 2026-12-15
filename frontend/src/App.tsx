import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from './components/Layout';
import { DashboardPage } from './pages/DashboardPage';
import { TrackDetailPage } from './pages/TrackDetailPage';
import { LessonStudioPage } from './pages/LessonStudioPage';
import { PlaygroundPage } from './pages/PlaygroundPage';
import { SearchPage } from './pages/SearchPage';

export function AppRoutes() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<DashboardPage />} />
        <Route path="/trilhas/:slug" element={<TrackDetailPage />} />
        <Route path="/trilhas/:slug/aulas/:lessonId" element={<LessonStudioPage />} />
        <Route path="/playground" element={<PlaygroundPage />} />
        <Route path="/busca" element={<SearchPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppRoutes />
    </BrowserRouter>
  );
}
