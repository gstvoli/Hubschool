export type TrackSlug =
  | 'html-css'
  | 'javascript'
  | 'typescript'
  | 'nodejs'
  | 'php'
  | 'python'
  | 'arquitetura-software';
export type TrackCategory = 'desenvolvimento' | 'arquitetura';
export type ExecutionMode = 'web-playground' | 'local-lab' | 'architecture-studio';
export type PracticeMode =
  | 'web-html-css'
  | 'web-js'
  | 'web-ts'
  | 'local-node'
  | 'local-php'
  | 'local-python'
  | 'arch-case';
export type LessonLevel = 'iniciante' | 'intermediario' | 'avancado';
export type LessonStatus = 'nao_iniciado' | 'em_andamento' | 'concluido';
export type CheckType = 'output-includes' | 'code-includes' | 'code-regex' | 'dom-selector';

export interface ReferenceLink {
  title: string;
  url: string;
}

export interface TrackSummary {
  slug: TrackSlug;
  name: string;
  tagline: string;
  versionFocus: string;
  category?: TrackCategory;
  executionMode: ExecutionMode;
  recommendedOrder: number;
  modulesCount: number;
  lessonsCount: number;
  completedLessons: number;
  challengesPassed: number;
  progressPercent: number;
  exercises?: number;
  completedExercises?: number;
  exercisesCount?: number;
  completedExercisesCount?: number;
  projects?: number;
  completedProjects?: number;
  projectsCount?: number;
  completedProjectsCount?: number;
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
    exercises?: number;
    completedExercises?: number;
    projects?: number;
    completedProjects?: number;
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
  exercisesCount?: number;
  completedExercisesCount?: number;
}

export interface TrackModuleMeta {
  id: string;
  title: string;
  level: LessonLevel;
  description: string;
  lessons: TrackLessonMeta[];
}

export interface ProjectStep {
  id: string;
  title: string;
  descriptionMarkdown: string;
  deliverable: string;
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
  solutionHtml?: string;
  solutionCss?: string;
  solutionCode: string;
  expectedConsoleOutput: string[];
  checks: PracticeCheck[];
  localLab?: LocalLabInfo;
}

export interface TrackProjectSummary {
  id: string;
  slug: string;
  trackSlug?: TrackSlug;
  trackName?: string;
  title: string;
  tagline: string;
  difficulty: LessonLevel;
  estimatedHours: number;
  technologies: string[];
  stepsCount?: number;
  completedStepsCount?: number;
  status?: LessonStatus;
  challengePassed?: boolean;
  completedStepIds?: string[];
}

export interface TrackProjectDetail {
  id: string;
  slug: string;
  title: string;
  tagline: string;
  difficulty: LessonLevel;
  estimatedHours: number;
  technologies: string[];
  overviewMarkdown: string;
  learningOutcomes: string[];
  steps: ProjectStep[];
  practice: LessonPractice;
  references: ReferenceLink[];
  status?: LessonStatus;
  completedStepIds?: string[];
  challengePassed?: boolean;
}

export interface TrackDetail {
  slug: TrackSlug;
  name: string;
  tagline: string;
  versionFocus: string;
  category?: TrackCategory;
  executionMode: ExecutionMode;
  recommendedOrder: number;
  overview: {
    summary: string;
    howItWorks: string;
    useCases: string[];
    whenNotToUse: string[];
    prerequisites: string[];
    officialReferences?: ReferenceLink[];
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
  projects?: TrackProjectSummary[];
}

export interface TrackDetailResponse {
  track: TrackDetail;
  stats: {
    lessonsCount: number;
    completedLessons: number;
    challengesPassed: number;
    progressPercent: number;
    exercisesCount?: number;
    completedExercises?: number;
    completedExercisesCount?: number;
    projectsCount?: number;
    completedProjects?: number;
    completedProjectsCount?: number;
  };
}

export interface LessonExercise {
  id: string;
  number: number;
  title: string;
  difficulty: LessonLevel;
  kind: 'code' | 'quiz';
  prompt: string;
  hint?: string;
  starterFiles?: {
    filename?: string;
    html?: string;
    css?: string;
    code: string;
  };
  solutionHtml?: string;
  solutionCss?: string;
  solutionCode?: string;
  checks?: PracticeCheck[];
  options?: string[];
  correctOptionIndex?: number;
  explanation?: string;
}

export interface LessonDetail {
  id: string;
  title: string;
  level: LessonLevel;
  estimatedMinutes: number;
  objectives: string[];
  contentMarkdown: string;
  keyTakeaways: string[];
  references?: ReferenceLink[];
  exercises?: LessonExercise[];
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
    category?: TrackCategory;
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
    completedExerciseIds?: string[];
    quizAnswers?: Record<string, number>;
  };
  navigation: {
    prev: LessonNavRef | null;
    next: LessonNavRef | null;
  };
}

export interface ProjectsCatalogResponse {
  projects: (TrackProjectSummary & {
    trackSlug: TrackSlug;
    trackName: string;
    trackCategory?: TrackCategory;
    category?: TrackCategory;
  })[];
}

export interface ProjectDetailResponse {
  track: {
    slug: TrackSlug;
    name: string;
    category?: TrackCategory;
    executionMode: ExecutionMode;
  };
  project: TrackProjectDetail;
  userState: {
    status: LessonStatus;
    completedStepIds: string[];
    challengePassed: boolean;
    updatedAt: string | null;
  };
}

export interface ExerciseProgressResponse {
  exerciseId: string;
  lessonId: string;
  trackSlug: TrackSlug;
  completed: boolean;
  selectedOption: number | null;
  updatedAt: string;
}

export interface ProjectProgressResponse {
  projectId: string;
  trackSlug: TrackSlug;
  status: LessonStatus;
  completedStepIds: string[];
  challengePassed: boolean;
  updatedAt: string;
}

export interface SearchResultItem {
  type: 'lesson' | 'cheatsheet' | 'pitfall' | 'glossary' | 'exercise' | 'project';
  trackSlug: TrackSlug;
  trackName: string;
  title: string;
  excerpt: string;
  lessonId?: string;
  projectId?: string;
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
