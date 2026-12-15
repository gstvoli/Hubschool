export type TrackSlug = 'javascript' | 'typescript' | 'nodejs' | 'php';
export type ExecutionMode = 'web-playground' | 'local-lab';
export type PracticeMode = 'web-js' | 'web-ts' | 'local-node' | 'local-php';
export type LessonLevel = 'iniciante' | 'intermediario' | 'avancado';
export type LessonStatus = 'nao_iniciado' | 'em_andamento' | 'concluido';
export type CheckType = 'output-includes' | 'code-includes' | 'code-regex' | 'dom-selector';

export interface TrackSummary {
  slug: TrackSlug;
  name: string;
  tagline: string;
  versionFocus: string;
  executionMode: ExecutionMode;
  recommendedOrder: number;
  modulesCount: number;
  lessonsCount: number;
  completedLessons: number;
  challengesPassed: number;
  progressPercent: number;
}

export interface RecentProgressItem {
  lessonId: string;
  lessonTitle: string;
  trackSlug: TrackSlug;
  trackName: string;
  status: LessonStatus;
  challengePassed: boolean;
  updatedAt: string;
}

export interface BookmarkedLessonItem {
  lessonId: string;
  lessonTitle: string;
  trackSlug: TrackSlug;
  trackName: string;
  createdAt: string;
}

export interface DashboardResponse {
  totals: {
    tracks: number;
    lessons: number;
    completedLessons: number;
    challengesPassed: number;
    savedSnippets: number;
    bookmarks: number;
  };
  tracks: TrackSummary[];
  recentProgress: RecentProgressItem[];
  bookmarkedLessons: BookmarkedLessonItem[];
}

export interface TracksListResponse {
  tracks: TrackSummary[];
}

export interface TrackLessonMeta {
  id: string;
  title: string;
  level: LessonLevel;
  estimatedMinutes: number;
  objectives: string[];
  practiceMode: PracticeMode;
  status: LessonStatus;
  challengePassed: boolean;
  isBookmarked: boolean;
}

export interface TrackModuleMeta {
  id: string;
  title: string;
  level: LessonLevel;
  description: string;
  lessons: TrackLessonMeta[];
}

export interface TrackDetail {
  slug: TrackSlug;
  name: string;
  tagline: string;
  versionFocus: string;
  executionMode: ExecutionMode;
  recommendedOrder: number;
  overview: {
    summary: string;
    howItWorks: string;
    useCases: string[];
    whenNotToUse: string[];
    prerequisites: string[];
    ecosystem: {
      packageManager: string;
      officialDocsUrl: string;
      keyTools: {
        name: string;
        category: string;
        description: string;
      }[];
    };
  };
  roadmap: {
    level: LessonLevel;
    title: string;
    milestones: string[];
  }[];
  localSetupGuide: {
    windows: string[];
    linuxMac: string[];
    verifyCommand: string;
    ideRecommendations: string[];
    commonSetupErrors: {
      problem: string;
      fix: string;
    }[];
  };
  cheatsheet: {
    category: string;
    items: {
      label: string;
      snippet: string;
      note: string;
    }[];
  }[];
  commonPitfalls: {
    title: string;
    badExample: string;
    goodExample: string;
    explanation: string;
  }[];
  glossary: {
    term: string;
    definition: string;
  }[];
  modules: TrackModuleMeta[];
}

export interface TrackDetailResponse {
  track: TrackDetail;
  stats: {
    lessonsCount: number;
    completedLessons: number;
    challengesPassed: number;
    progressPercent: number;
  };
}

export interface PracticeCheck {
  id: string;
  description: string;
  type: CheckType;
  target: string;
}

export interface LocalLabInfo {
  prerequisites: string[];
  quickCreatePowerShell: string;
  quickCreateBash: string;
  runCommand: string;
  howToVerifyLocally: string[];
  troubleshooting: string[];
}

export interface LessonPractice {
  mode: PracticeMode;
  title: string;
  instructions: string;
  files: {
    filename: string;
    html?: string;
    css?: string;
    code: string;
  };
  solutionCode: string;
  expectedConsoleOutput: string[];
  checks: PracticeCheck[];
  localLab?: LocalLabInfo;
}

export interface LessonDetail {
  id: string;
  title: string;
  level: LessonLevel;
  estimatedMinutes: number;
  objectives: string[];
  contentMarkdown: string;
  keyTakeaways: string[];
  practice: LessonPractice;
}

export interface LessonNavRef {
  id: string;
  title: string;
}

export interface LessonDetailResponse {
  track: {
    slug: TrackSlug;
    name: string;
    executionMode: ExecutionMode;
  };
  module: {
    id: string;
    title: string;
  };
  lesson: LessonDetail;
  userState: {
    status: LessonStatus;
    challengePassed: boolean;
    isBookmarked: boolean;
    note: string;
    updatedAt: string | null;
  };
  navigation: {
    prev: LessonNavRef | null;
    next: LessonNavRef | null;
  };
}

export interface SearchResultItem {
  type: 'lesson' | 'cheatsheet' | 'pitfall' | 'glossary';
  trackSlug: TrackSlug;
  trackName: string;
  title: string;
  excerpt: string;
  lessonId?: string;
}

export interface SearchResponse {
  query: string;
  results: SearchResultItem[];
}

export interface ProgressResponse {
  lessonId: string;
  trackSlug: TrackSlug;
  status: LessonStatus;
  challengePassed: boolean;
  updatedAt: string;
}

export interface StudyNote {
  lessonId: string;
  trackSlug: TrackSlug;
  content: string;
  updatedAt: string;
}

export interface SavedSnippet {
  id: string;
  trackSlug: TrackSlug;
  lessonId: string | null;
  title: string;
  mode: PracticeMode;
  htmlCode: string;
  cssCode: string;
  mainCode: string;
  isFavorite: boolean;
  createdAt: string;
  updatedAt: string;
}
