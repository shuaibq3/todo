export interface User {
  username: string;
  name: string;
  email?: string | number;
  password?: string;
}

export interface Attachment {
  path: string;
  metadata: string; // JSON string containing originalname, mimetype, etc.
}

export interface CustomField {
  id?: number;
  name: string;
  value: string;
  todoId?: string;
}

export interface Todo {
  id: string;
  title: string;
  description: string;
  status: string;
  ownerId: string;
  ownerName?: string;
  parentId?: string | null;
  createTimestamp?: string;
  updateTimestamp?: string;
  sharedWith?: { username: string; name: string }[];
  customFields?: CustomField[];
  attachments?: Attachment[];
}

export interface RefreshToken {
  id: string;
  token: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
  revoked: number;
}

export interface LoginRequest {
  username: string;
  password?: string;
}

export interface LoginResponse {
  accessToken: string;
  refreshToken: string;
}

export interface CreateUserRequest {
  username: string;
  password?: string;
  name: string;
  email?: string | number;
}

export interface CreateUserResponse {
  username: string;
  name: string;
}
