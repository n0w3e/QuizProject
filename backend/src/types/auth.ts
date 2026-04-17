export interface RegisterRequest {
  name: string;
  email: string;
  password: string;
  role: 'ORGANIZER' | 'PARTICIPANT';
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: {
    id: string;
    name: string;
    email: string;
    role: string;
  };
  token: string;
}

export interface ErrorResponse {
  success: false;
  error: {
    code: string;
    message: string;
    details?: any;
  };
}
