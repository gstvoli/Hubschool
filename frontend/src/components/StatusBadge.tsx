import { Globe, Terminal, CheckCircle2, Clock, Circle, Compass } from 'lucide-react';
import type { ExecutionMode, LessonLevel, LessonStatus } from '../types/hubschool';

export function ExecutionModeBadge({ mode }: { mode: ExecutionMode }) {
  if (mode === 'web-playground') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-600/20">
        <Globe className="h-3 w-3" />
        Playground Web Ao Vivo
      </span>
    );
  }

  if (mode === 'architecture-studio') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-purple-50 px-2.5 py-0.5 text-xs font-medium text-purple-700 ring-1 ring-inset ring-purple-600/20">
        <Compass className="h-3 w-3" />
        Estudo de Caso &amp; Quiz
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700 ring-1 ring-inset ring-emerald-600/20">
      <Terminal className="h-3 w-3" />
      Laboratório Guiado PC
    </span>
  );
}

export function LevelBadge({ level }: { level: LessonLevel }) {
  const map: Record<LessonLevel, { label: string; style: string }> = {
    iniciante: { label: 'Iniciante', style: 'bg-sky-50 text-sky-700 ring-sky-600/20' },
    intermediario: { label: 'Intermediário', style: 'bg-amber-50 text-amber-700 ring-amber-600/20' },
    avancado: { label: 'Avançado', style: 'bg-purple-50 text-purple-700 ring-purple-600/20' },
  };
  const info = map[level] ?? map.iniciante;
  return (
    <span
      className={`inline-flex items-center rounded-full px-2 py-0.5 text-xs font-medium ring-1 ring-inset ${info.style}`}
    >
      {info.label}
    </span>
  );
}

export function LessonStatusBadge({ status }: { status: LessonStatus }) {
  if (status === 'concluido') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
        <CheckCircle2 className="h-3.5 w-3.5" />
        Concluído
      </span>
    );
  }
  if (status === 'em_andamento') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-700">
        <Clock className="h-3.5 w-3.5" />
        Em andamento
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600">
      <Circle className="h-3 w-3" />
      Não iniciado
    </span>
  );
}
