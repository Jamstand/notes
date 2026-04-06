export interface User {
  id: string;
  email: string;
  createdAt: string;
  updatedAt: string;
}

export interface Notebook {
  id: string;
  title: string;
  userId: string;
  createdAt: string;
  updatedAt: string;
}

export interface Tag {
  id: string;
  name: string;
  userId: string;
}

export interface Note {
  id: string;
  title: string;
  content: object | null;
  notebookId: string | null;
  userId: string;
  isPinned: boolean;
  isTrashed: boolean;
  createdAt: string;
  updatedAt: string;
  tags?: Tag[];
  notebook?: Notebook | null;
}

export interface AuthTokens {
  accessToken: string;
  refreshToken: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  page: number;
  limit: number;
}
