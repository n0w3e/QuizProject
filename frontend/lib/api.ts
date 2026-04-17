const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  user: User;
  token: string;
}

export interface RegisterData {
  name: string;
  email: string;
  password: string;
  role: 'ORGANIZER' | 'PARTICIPANT';
}

export interface LoginData {
  email: string;
  password: string;
}

export interface Quiz {
  id: string;
  title: string;
  category: string;
  timePerQuestion: number;
  creatorId: string;
  createdAt: string;
  updatedAt: string;
  questions?: Question[];
  _count?: {
    questions: number;
  };
}

export interface Question {
  id: string;
  quizId: string;
  text: string;
  type: string;
  imageUrl?: string;
  timeLimit: number;
  order: number;
  options: Option[];
}

export interface Option {
  id: string;
  questionId: string;
  text: string;
  isCorrect: boolean;
  order: number;
}

export interface CreateQuizData {
  title: string;
  category: string;
  timePerQuestion: number;
}

export interface UpdateQuizData {
  title?: string;
  category?: string;
  timePerQuestion?: number;
}

export interface CreateQuestionData {
  text: string;
  type: 'SINGLE_CHOICE_TEXT' | 'MULTIPLE_CHOICE_TEXT' | 'SINGLE_CHOICE_IMAGE' | 'MULTIPLE_CHOICE_IMAGE';
  imageUrl?: string;
  options: { text: string; isCorrect: boolean }[];
  timeLimit?: number;
}

export interface UpdateQuestionData {
  text?: string;
  options?: { text: string; isCorrect: boolean }[];
  timeLimit?: number;
}

export interface Room {
  id: string;
  code: string;
  quizId: string;
  status: string;
  isPublic: boolean;
  quiz?: Quiz & {
    creator: {
      id: string;
      name: string;
    };
    _count: {
      questions: number;
    };
  };
  _count?: {
    participations: number;
  };
}

class ApiClient {
  private getHeaders(includeAuth = false): HeadersInit {
    const headers: HeadersInit = {
      'Content-Type': 'application/json',
    };

    if (includeAuth) {
      const token = localStorage.getItem('token');
      if (token) {
        headers['Authorization'] = `Bearer ${token}`;
      }
    }

    return headers;
  }

  async register(data: RegisterData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/register`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка регистрации');
    }

    const result = await response.json();
    
    
    if (result.token) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      document.cookie = `token=${result.token}; path=/; max-age=${7 * 24 * 60 * 60}`; 
    }

    return result;
  }

  async login(data: LoginData): Promise<AuthResponse> {
    const response = await fetch(`${API_URL}/api/auth/login`, {
      method: 'POST',
      headers: this.getHeaders(),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка входа');
    }

    const result = await response.json();
    
    
    if (result.token) {
      localStorage.setItem('token', result.token);
      localStorage.setItem('user', JSON.stringify(result.user));
      
      document.cookie = `token=${result.token}; path=/; max-age=${7 * 24 * 60 * 60}`; 
    }

    return result;
  }

  async logout(): Promise<void> {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    
    document.cookie = 'token=; path=/; max-age=0';
    
    await fetch(`${API_URL}/api/auth/logout`, {
      method: 'POST',
      headers: this.getHeaders(true),
    });
  }

  async getMe(): Promise<User> {
    const response = await fetch(`${API_URL}/api/auth/me`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      throw new Error('Не авторизован');
    }

    const result = await response.json();
    return result.user;
  }

  getStoredUser(): User | null {
    if (typeof window === 'undefined') return null;
    
    const userStr = localStorage.getItem('user');
    if (!userStr) return null;
    
    try {
      return JSON.parse(userStr);
    } catch {
      return null;
    }
  }

  getToken(): string | null {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem('token');
  }

  isAuthenticated(): boolean {
    return !!this.getToken();
  }

  
  async createQuiz(data: CreateQuizData): Promise<Quiz> {
    const response = await fetch(`${API_URL}/api/quizzes`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка создания квиза');
    }

    const result = await response.json();
    return result.quiz;
  }

  async getQuizzes(): Promise<Quiz[]> {
    const response = await fetch(`${API_URL}/api/quizzes`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения квизов');
    }

    const result = await response.json();
    return result.quizzes;
  }

  async getAllQuizzes(): Promise<Quiz[]> {
    const response = await fetch(`${API_URL}/api/quizzes/all`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения квизов');
    }

    const result = await response.json();
    return result.quizzes;
  }

  async getQuizById(id: string): Promise<Quiz> {
    const response = await fetch(`${API_URL}/api/quizzes/${id}`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения квиза');
    }

    const result = await response.json();
    return result.quiz;
  }

  async updateQuiz(id: string, data: UpdateQuizData): Promise<Quiz> {
    const response = await fetch(`${API_URL}/api/quizzes/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка обновления квиза');
    }

    const result = await response.json();
    return result.quiz;
  }

  async deleteQuiz(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/quizzes/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка удаления квиза');
    }
  }

  
  async addQuestion(quizId: string, data: CreateQuestionData): Promise<Question> {
    const response = await fetch(`${API_URL}/api/quizzes/${quizId}/questions`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка добавления вопроса');
    }

    const result = await response.json();
    return result.question;
  }

  async updateQuestion(id: string, data: UpdateQuestionData): Promise<Question> {
    const response = await fetch(`${API_URL}/api/questions/${id}`, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка обновления вопроса');
    }

    const result = await response.json();
    return result.question;
  }

  async deleteQuestion(id: string): Promise<void> {
    const response = await fetch(`${API_URL}/api/questions/${id}`, {
      method: 'DELETE',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка удаления вопроса');
    }
  }

  
  async startQuiz(quizId: string, isPublic: boolean = false): Promise<Room> {
    const response = await fetch(`${API_URL}/api/quizzes/${quizId}/start`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ isPublic }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка запуска квиза');
    }

    const result = await response.json();
    return result.room;
  }

  async getPublicRooms(): Promise<Room[]> {
    const response = await fetch(`${API_URL}/api/quizzes/public-rooms`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения публичных комнат');
    }

    const result = await response.json();
    return result.rooms;
  }

  
  async getUserHistory(): Promise<any> {
    const response = await fetch(`${API_URL}/api/users/history`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения истории');
    }

    const result = await response.json();
    return result.history;
  }

  async updateUserProfile(data: {
    name?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
  }): Promise<User> {
    const response = await fetch(`${API_URL}/api/users/profile`, {
      method: 'PUT',
      headers: this.getHeaders(true),
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка обновления профиля');
    }

    const result = await response.json();
    
    
    if (result.user) {
      localStorage.setItem('user', JSON.stringify(result.user));
    }
    
    return result.user;
  }

  
  async submitSoloQuiz(quizId: string, answers: Record<string, string[]>): Promise<{ participationId: string }> {
    const response = await fetch(`${API_URL}/api/quizzes/${quizId}/solo`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({ answers }),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка отправки результатов');
    }

    const result = await response.json();
    return result;
  }

  async createRoomAsParticipant(quizId: string): Promise<Room> {
    const response = await fetch(`${API_URL}/api/quizzes/${quizId}/create-room`, {
      method: 'POST',
      headers: this.getHeaders(true),
      body: JSON.stringify({}),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка создания комнаты');
    }

    const result = await response.json();
    return result.room;
  }

  async getQuizResult(quizId: string, participationId: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/quizzes/${quizId}/result/${participationId}`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения результатов');
    }

    const result = await response.json();
    return result;
  }

  async getRoomResults(roomCode: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/rooms/${roomCode}/results`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения результатов комнаты');
    }

    const result = await response.json();
    return result;
  }

  async getRoomInfo(roomCode: string): Promise<any> {
    const response = await fetch(`${API_URL}/api/rooms/${roomCode}`, {
      method: 'GET',
      headers: this.getHeaders(true),
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error?.message || 'Ошибка получения информации о комнате');
    }

    const result = await response.json();
    return result;
  }
}

export const api = new ApiClient();
