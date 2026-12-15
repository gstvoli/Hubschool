import type {
  DashboardResponse,
  LessonDetailResponse,
  LessonStatus,
  PracticeMode,
  ProgressResponse,
  SavedSnippet,
  SearchResponse,
  StudyNote,
  TrackDetailResponse,
  TracksListResponse,
  TrackSlug,
} from '../types/hubschool';

const BASE_URL = '/api/v1';

export class ApiError extends Error {
  status: number;
  code?: string;

  constructor(message: string, status: number, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.code = code;
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
    ...init,
  });

  if (!response.ok) {
    let message = `Erro HTTP ${response.status}`;
    let code: string | undefined;
    try {
      const payload = (await response.json()) as {
        error?: { message?: string; code?: string };
      };
      if (payload?.error?.message) {
        message = payload.error.message;
      }
      code = payload?.error?.code;
    } catch {
      // keep default HTTP error message
    }
    throw new ApiError(message, response.status, code);
  }

  return (await response.json()) as T;
}

export const api = {
  getDashboard(): Promise<DashboardResponse> {
    return request<DashboardResponse>('/dashboard');
  },

  getTracks(): Promise<TracksListResponse> {
    return request<TracksListResponse>('/tracks');
  },

  getTrack(slug: string): Promise<TrackDetailResponse> {
    return request<TrackDetailResponse>(`/tracks/${encodeURIComponent(slug)}`);
  },

  getLesson(slug: string, lessonId: string): Promise<LessonDetailResponse> {
    return request<LessonDetailResponse>(
      `/tracks/${encodeURIComponent(slug)}/lessons/${encodeURIComponent(lessonId)}`
    );
  },

  search(query: string, track?: string): Promise<SearchResponse> {
    const params = new URLSearchParams({ q: query });
    if (track) {
      params.set('track', track);
    }
    return request<SearchResponse>(`/search?${params.toString()}`);
  },

  updateProgress(
    lessonId: string,
    payload: { trackSlug: TrackSlug; status: LessonStatus; challengePassed?: boolean }
  ): Promise<ProgressResponse> {
    return request<ProgressResponse>(`/progress/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  getNotes(trackSlug?: TrackSlug): Promise<{ notes: StudyNote[] }> {
    const query = trackSlug ? `?trackSlug=${encodeURIComponent(trackSlug)}` : '';
    return request<{ notes: StudyNote[] }>(`/notes${query}`);
  },

  saveNote(
    lessonId: string,
    payload: { trackSlug: TrackSlug; content: string }
  ): Promise<StudyNote> {
    return request<StudyNote>(`/notes/${encodeURIComponent(lessonId)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  addBookmark(
    lessonId: string,
    trackSlug: TrackSlug
  ): Promise<{ lessonId: string; isBookmarked: boolean }> {
    return request<{ lessonId: string; isBookmarked: boolean }>(
      `/bookmarks/${encodeURIComponent(lessonId)}`,
      {
        method: 'POST',
        body: JSON.stringify({ trackSlug }),
      }
    );
  },

  removeBookmark(lessonId: string): Promise<{ lessonId: string; isBookmarked: boolean }> {
    return request<{ lessonId: string; isBookmarked: boolean }>(
      `/bookmarks/${encodeURIComponent(lessonId)}`,
      {
        method: 'DELETE',
      }
    );
  },

  getSnippets(trackSlug?: TrackSlug): Promise<{ snippets: SavedSnippet[] }> {
    const query = trackSlug ? `?trackSlug=${encodeURIComponent(trackSlug)}` : '';
    return request<{ snippets: SavedSnippet[] }>(`/snippets${query}`);
  },

  createSnippet(payload: {
    trackSlug: TrackSlug;
    lessonId?: string | null;
    title: string;
    mode: PracticeMode;
    htmlCode?: string;
    cssCode?: string;
    mainCode: string;
    isFavorite?: boolean;
  }): Promise<{ snippet: SavedSnippet }> {
    return request<{ snippet: SavedSnippet }>('/snippets', {
      method: 'POST',
      body: JSON.stringify(payload),
    });
  },

  updateSnippet(
    id: string,
    payload: Partial<{
      trackSlug: TrackSlug;
      title: string;
      mode: PracticeMode;
      htmlCode: string;
      cssCode: string;
      mainCode: string;
      isFavorite: boolean;
    }>
  ): Promise<{ snippet: SavedSnippet }> {
    return request<{ snippet: SavedSnippet }>(`/snippets/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    });
  },

  deleteSnippet(id: string): Promise<{ deleted: boolean; id: string }> {
    return request<{ deleted: boolean; id: string }>(`/snippets/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
  },
};
