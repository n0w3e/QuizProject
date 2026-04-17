'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, User, Quiz } from '@/lib/api';

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [quizzes, setQuizzes] = useState<Quiz[]>([]);
  const [allQuizzes, setAllQuizzes] = useState<Quiz[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    const checkAuth = async () => {
      if (!api.isAuthenticated()) {
        router.push('/auth/login');
        return;
      }

      try {
        const userData = await api.getMe();
        setUser(userData);

        if (userData.role === 'ORGANIZER') {
          const quizzesData = await api.getQuizzes();
          setQuizzes(quizzesData);
        } else {
          const allQuizzesData = await api.getAllQuizzes();
          setAllQuizzes(allQuizzesData);
        }
      } catch (error) {
        router.push('/auth/login');
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, [router]);

  const handleLogout = async () => {
    await api.logout();
    router.replace('/');
  };

  const handleDeleteQuiz = async (id: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот квиз?')) {
      return;
    }

    try {
      await api.deleteQuiz(id);
      setQuizzes(quizzes.filter((q) => q.id !== id));
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка удаления квиза');
    }
  };

  const filteredQuizzes = user?.role === 'ORGANIZER' 
    ? quizzes.filter(q => q.title.toLowerCase().includes(searchQuery.toLowerCase()) || q.category.toLowerCase().includes(searchQuery.toLowerCase()))
    : allQuizzes.filter(q => q.title.toLowerCase().includes(searchQuery.toLowerCase()) || q.category.toLowerCase().includes(searchQuery.toLowerCase()));

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-gray-200 border-t-[#FF9F66] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#2A2A2C] text-sm font-medium">Загрузка</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FDF8F0] relative">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      {}
      <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center gap-3 animate-slide-in">
              <div className="w-9 h-9 bg-[#FF9F66] rounded-2xl"></div>
              <span className="text-xl font-bold text-[#2A2A2C]">QuizMaster</span>
            </div>
            
            <div className="flex items-center gap-3 animate-slide-in" style={{ animationDelay: '0.1s' }}>
              <button
                onClick={() => router.push('/profile')}
                className="px-4 py-2 text-sm font-medium text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200"
              >
                Профиль
              </button>
              
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
                <div className="w-7 h-7 bg-[#64B5F6] rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-[#2A2A2C]">{user?.name}</span>
              </div>
              
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-sm font-medium text-[#2A2A2C] hover:text-red-600 transition-colors duration-200"
              >
                Выйти
              </button>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative max-w-6xl mx-auto px-6 lg:px-8 py-12">
        {error && (
          <div className="mb-8 p-4 bg-red-50 rounded-2xl shadow-sm animate-shake">
            <p className="text-sm font-medium text-red-900">{error}</p>
          </div>
        )}

        {}
        <div className="mb-12">
          <div className="flex items-end justify-between mb-8">
            <div className="animate-slide-in">
              <h1 className="text-5xl font-bold text-[#2A2A2C] mb-2">
                {user?.role === 'ORGANIZER' ? 'Мои квизы' : 'Квизы'}
              </h1>
              <p className="text-lg text-gray-600 font-medium">
                {user?.role === 'ORGANIZER' 
                  ? 'Управление квизами' 
                  : 'Выберите квиз для игры'}
              </p>
            </div>
            
            {user?.role === 'ORGANIZER' && (
              <button
                onClick={() => router.push('/quiz/create')}
                className="px-8 py-3 bg-[#FF9F66] text-white text-sm font-bold rounded-2xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg animate-slide-in"
                style={{ animationDelay: '0.2s' }}
              >
                Создать квиз
              </button>
            )}
          </div>

          {}
          <div className="flex gap-3 animate-slide-in" style={{ animationDelay: '0.3s' }}>
            <input
              type="text"
              placeholder="Поиск квизов..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-5 py-3 bg-white rounded-2xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
            />
            
            {user?.role === 'PARTICIPANT' && (
              <button
                onClick={() => router.push('/quiz/join')}
                className="px-8 py-3 bg-[#64B5F6] text-white text-sm font-bold rounded-2xl hover:bg-[#42A5F5] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg whitespace-nowrap"
              >
                Ввести код
              </button>
            )}
          </div>
        </div>

        {}
        {filteredQuizzes.length === 0 ? (
          <div className="bg-white rounded-2xl p-20 text-center shadow-sm animate-fade-in">
            <div className="w-20 h-20 bg-gray-100 rounded-3xl mx-auto mb-6"></div>
            <h3 className="text-2xl font-bold text-[#2A2A2C] mb-3">
              {searchQuery ? 'Ничего не найдено' : 'Нет квизов'}
            </h3>
            <p className="text-gray-600 font-medium mb-8">
              {searchQuery 
                ? 'Попробуйте изменить запрос' 
                : user?.role === 'ORGANIZER' 
                  ? 'Создайте первый квиз' 
                  : 'Квизы появятся позже'}
            </p>
            {!searchQuery && user?.role === 'ORGANIZER' && (
              <button
                onClick={() => router.push('/quiz/create')}
                className="px-8 py-3 bg-[#FF9F66] text-white text-sm font-bold rounded-2xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
              >
                Создать квиз
              </button>
            )}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredQuizzes.map((quiz, index) => (
              <div
                key={quiz.id}
                className="group bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1.5 transition-all duration-200"
                style={{ 
                  animation: 'fadeInUp 0.4s ease-out forwards',
                  animationDelay: `${index * 60}ms`,
                  opacity: 0
                }}
              >
                <div className="mb-5">
                  <h3 className="text-xl font-bold text-[#2A2A2C] mb-3 line-clamp-2 group-hover:text-[#FF9F66] transition-colors duration-200">
                    {quiz.title}
                  </h3>
                  <span className="inline-block px-3 py-1.5 bg-gray-50 text-gray-700 rounded-xl text-xs font-bold">
                    {quiz.category}
                  </span>
                </div>
                
                <div className="flex items-center gap-5 text-sm text-gray-500 font-medium mb-6 pt-5 border-t border-gray-100">
                  <span>{quiz._count?.questions || 0} вопросов</span>
                  <span>{quiz.timePerQuestion}с</span>
                </div>
                
                {user?.role === 'ORGANIZER' ? (
                  <div className="flex gap-2">
                    <button
                      onClick={() => router.push(`/quiz/${quiz.id}/edit`)}
                      className="flex-1 px-4 py-2.5 bg-[#FF9F66] text-white text-sm font-bold rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200"
                    >
                      Редактировать
                    </button>
                    <button
                      onClick={() => handleDeleteQuiz(quiz.id)}
                      className="px-4 py-2.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-xl active:scale-98 transition-all duration-200"
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <button
                      onClick={() => router.push(`/quiz/${quiz.id}/solo`)}
                      className="w-full px-4 py-2.5 bg-[#FF9F66] text-white text-sm font-bold rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200"
                    >
                      Играть соло
                    </button>
                    <button
                      onClick={() => router.push(`/quiz/${quiz.id}/create-room`)}
                      className="w-full px-4 py-2.5 bg-[#64B5F6] text-white text-sm font-bold rounded-xl hover:bg-[#42A5F5] active:scale-98 transition-all duration-200"
                    >
                      Создать комнату
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
