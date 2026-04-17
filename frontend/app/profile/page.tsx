'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { api, User } from '@/lib/api';

interface QuestionResult {
  questionId: string;
  questionText: string;
  questionType: string;
  imageUrl?: string;
  userAnswers: { id: string; text: string }[];
  correctAnswers: { id: string; text: string }[];
  isCorrect: boolean;
}

interface ParticipantResult {
  userId: string;
  userName: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  totalTime: number;
  rank: number;
}

export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [history, setHistory] = useState<any[]>([]);
  const [expandedParticipation, setExpandedParticipation] = useState<string | null>(null);
  const [roomResults, setRoomResults] = useState<Map<string, ParticipantResult[]>>(new Map());
  const [questionResults, setQuestionResults] = useState<Map<string, QuestionResult[]>>(new Map());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  
  const [activeTab, setActiveTab] = useState<'info' | 'history'>('info');
  const [isEditing, setIsEditing] = useState(false);
  
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });

  useEffect(() => {
    const loadProfile = async () => {
      if (!api.isAuthenticated()) {
        router.replace('/auth/login');
        return;
      }

      try {
        const userData = await api.getMe();
        setUser(userData);
        setFormData({
          name: userData.name,
          email: userData.email,
          currentPassword: '',
          newPassword: '',
          confirmPassword: '',
        });

        const historyData = await api.getUserHistory();
        setHistory(historyData);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка загрузки профиля');
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, [router]);

  const loadParticipationDetails = async (participation: any) => {
    if (expandedParticipation === participation.id) {
      setExpandedParticipation(null);
      return;
    }

    setExpandedParticipation(participation.id);

    
    if (participation.room) {
      try {
        const roomData = await api.getRoomResults(participation.room.code);
        setRoomResults(prev => new Map(prev).set(participation.id, roomData.results));

        
        const details = await api.getQuizResult(participation.quiz.id, participation.id);
        setQuestionResults(prev => new Map(prev).set(participation.id, details.questions));
      } catch (error) {
        console.error('Error loading room results:', error);
      }
    } else {
      
      try {
        const details = await api.getQuizResult(participation.quiz.id, participation.id);
        setQuestionResults(prev => new Map(prev).set(participation.id, details.questions));
      } catch (error) {
        console.error('Error loading quiz results:', error);
      }
    }
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    
    if (formData.newPassword && formData.newPassword !== formData.confirmPassword) {
      setError('Пароли не совпадают');
      return;
    }

    if (formData.newPassword && formData.newPassword.length < 6) {
      setError('Пароль должен быть не менее 6 символов');
      return;
    }

    if (formData.newPassword && !formData.currentPassword) {
      setError('Для изменения пароля необходимо указать текущий пароль');
      return;
    }

    try {
      const updateData: any = {};
      
      if (formData.name !== user?.name) {
        updateData.name = formData.name;
      }
      
      if (formData.email !== user?.email) {
        updateData.email = formData.email;
      }
      
      if (formData.newPassword) {
        updateData.currentPassword = formData.currentPassword;
        updateData.newPassword = formData.newPassword;
      }

      const updatedUser = await api.updateUserProfile(updateData);
      setUser(updatedUser);
      setSuccess('Профиль успешно обновлен');
      setIsEditing(false);
      
      
      setFormData({
        ...formData,
        currentPassword: '',
        newPassword: '',
        confirmPassword: '',
      });
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка обновления профиля');
    }
  };

  const handleLogout = async () => {
    await api.logout();
    router.replace('/');
  };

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

      <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <div className="flex items-center gap-6 animate-slide-in">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 bg-[#FF9F66] rounded-2xl"></div>
                <span className="text-xl font-bold text-[#2A2A2C]">QuizMaster</span>
              </div>
              <button
                onClick={() => router.push('/dashboard')}
                className="text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200 text-sm font-medium"
              >
                ← Назад к квизам
              </button>
            </div>
            <div className="flex items-center gap-3 animate-slide-in" style={{ animationDelay: '0.1s' }}>
              <div className="hidden md:flex items-center gap-2 px-3 py-2 bg-gray-50 rounded-xl">
                <div className="w-7 h-7 bg-[#64B5F6] rounded-lg flex items-center justify-center text-white text-sm font-bold">
                  {user?.name.charAt(0).toUpperCase()}
                </div>
                <span className="text-sm font-medium text-[#2A2A2C]">{user?.name}</span>
              </div>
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

        {success && (
          <div className="mb-8 p-4 bg-green-50 rounded-2xl shadow-sm animate-fade-in">
            <p className="text-sm font-medium text-green-900">{success}</p>
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-md overflow-hidden animate-fade-in">
          {}
          <div className="border-b border-gray-100">
            <div className="flex">
              <button
                onClick={() => setActiveTab('info')}
                className={`px-6 py-4 font-bold text-sm transition-colors duration-200 ${
                  activeTab === 'info'
                    ? 'text-[#FF9F66] border-b-2 border-[#FF9F66]'
                    : 'text-gray-600 hover:text-[#2A2A2C]'
                }`}
              >
                Личная информация
              </button>
              <button
                onClick={() => setActiveTab('history')}
                className={`px-6 py-4 font-bold text-sm transition-colors duration-200 ${
                  activeTab === 'history'
                    ? 'text-[#FF9F66] border-b-2 border-[#FF9F66]'
                    : 'text-gray-600 hover:text-[#2A2A2C]'
                }`}
              >
                История квизов
              </button>
            </div>
          </div>

          {}
          <div className="p-8">
            {activeTab === 'info' ? (
              <div>
                <div className="flex justify-between items-center mb-6">
                  <h2 className="text-3xl font-bold text-[#2A2A2C]">Личная информация</h2>
                  {!isEditing && (
                    <button
                      onClick={() => setIsEditing(true)}
                      className="px-6 py-2.5 bg-[#FF9F66] text-white text-sm font-bold rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      Редактировать
                    </button>
                  )}
                </div>

                {!isEditing ? (
                  <div className="space-y-6">
                    <div className="border-b border-gray-100 pb-5">
                      <p className="text-sm text-gray-600 mb-2 font-medium">Имя</p>
                      <p className="text-lg font-bold text-[#2A2A2C]">{user?.name}</p>
                    </div>
                    <div className="border-b border-gray-100 pb-5">
                      <p className="text-sm text-gray-600 mb-2 font-medium">Email</p>
                      <p className="text-lg font-bold text-[#2A2A2C]">{user?.email}</p>
                    </div>
                    <div className="border-b border-gray-100 pb-5">
                      <p className="text-sm text-gray-600 mb-2 font-medium">Роль</p>
                      <p className="text-lg font-bold text-[#2A2A2C]">
                        {user?.role === 'ORGANIZER' ? 'Организатор' : 'Участник'}
                      </p>
                    </div>

                    <div className="pt-6">
                      <button
                        onClick={handleLogout}
                        className="w-full px-6 py-3 bg-red-500 text-white text-sm font-bold rounded-xl hover:bg-red-600 active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        Выйти из аккаунта
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleUpdateProfile} className="space-y-6">
                    <div>
                      <label className="block text-sm font-bold text-[#2A2A2C] mb-2">
                        Имя
                      </label>
                      <input
                        type="text"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-bold text-[#2A2A2C] mb-2">
                        Email
                      </label>
                      <input
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                        required
                      />
                    </div>

                    <div className="border-t border-gray-100 pt-6">
                      <h3 className="text-xl font-bold text-[#2A2A2C] mb-4">Изменить пароль</h3>
                      
                      <div className="space-y-4">
                        <div>
                          <label className="block text-sm font-bold text-[#2A2A2C] mb-2">
                            Текущий пароль
                          </label>
                          <input
                            type="password"
                            value={formData.currentPassword}
                            onChange={(e) => setFormData({ ...formData, currentPassword: e.target.value })}
                            className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-[#2A2A2C] mb-2">
                            Новый пароль
                          </label>
                          <input
                            type="password"
                            value={formData.newPassword}
                            onChange={(e) => setFormData({ ...formData, newPassword: e.target.value })}
                            className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                          />
                        </div>

                        <div>
                          <label className="block text-sm font-bold text-[#2A2A2C] mb-2">
                            Подтвердите новый пароль
                          </label>
                          <input
                            type="password"
                            value={formData.confirmPassword}
                            onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
                            className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                          />
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-3">
                      <button
                        type="submit"
                        className="flex-1 px-6 py-3 bg-[#FF9F66] text-white text-sm font-bold rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        Сохранить изменения
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setIsEditing(false);
                          setFormData({
                            name: user?.name || '',
                            email: user?.email || '',
                            currentPassword: '',
                            newPassword: '',
                            confirmPassword: '',
                          });
                        }}
                        className="flex-1 px-6 py-3 bg-gray-200 text-[#2A2A2C] text-sm font-bold rounded-xl hover:bg-gray-300 active:scale-98 transition-all duration-200"
                      >
                        Отмена
                      </button>
                    </div>
                  </form>
                )}
              </div>
            ) : (
              <div>
                <h2 className="text-3xl font-bold text-[#2A2A2C] mb-8">История квизов</h2>

                {history.length === 0 ? (
                  <div className="bg-white rounded-2xl p-20 text-center shadow-sm">
                    <div className="w-20 h-20 bg-gray-100 rounded-3xl mx-auto mb-6"></div>
                    <h3 className="text-2xl font-bold text-[#2A2A2C] mb-3">
                      {user?.role === 'ORGANIZER' 
                        ? 'У вас пока нет проведенных квизов' 
                        : 'Вы еще не участвовали в квизах'}
                    </h3>
                    <p className="text-gray-600 font-medium">
                      Начните играть, чтобы увидеть историю
                    </p>
                  </div>
                ) : user?.role === 'ORGANIZER' ? (
                  
                  <div className="space-y-6">
                    {history.map((quiz: any) => (
                      <div key={quiz.id} className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200">
                        <div className="flex justify-between items-start mb-6">
                          <div>
                            <h3 className="text-2xl font-bold text-[#2A2A2C] mb-2">{quiz.title}</h3>
                            <p className="text-gray-600 font-medium">Категория: {quiz.category}</p>
                          </div>
                          <div className="text-right">
                            <p className="text-sm text-gray-500 font-medium">
                              Создан: {new Date(quiz.createdAt).toLocaleDateString('ru-RU')}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-3 gap-4 mb-4">
                          <div className="bg-[#64B5F6]/10 rounded-xl p-4">
                            <p className="text-sm text-gray-600 mb-1 font-medium">Вопросов</p>
                            <p className="text-2xl font-bold text-[#64B5F6]">{quiz._count.questions}</p>
                          </div>
                          <div className="bg-green-50 rounded-xl p-4">
                            <p className="text-sm text-gray-600 mb-1 font-medium">Всего участий</p>
                            <p className="text-2xl font-bold text-green-600">{quiz._count.participations}</p>
                          </div>
                          <div className="bg-[#FF9F66]/10 rounded-xl p-4">
                            <p className="text-sm text-gray-600 mb-1 font-medium">Проведено сессий</p>
                            <p className="text-2xl font-bold text-[#FF9F66]">{quiz.rooms.length}</p>
                          </div>
                        </div>

                        {quiz.rooms.length > 0 && (
                          <div>
                            <h4 className="font-bold text-[#2A2A2C] mb-3">Последние сессии:</h4>
                            <div className="space-y-2">
                              {quiz.rooms.slice(0, 3).map((room: any) => (
                                <div key={room.id} className="bg-gray-50 rounded-xl p-3 flex justify-between items-center">
                                  <div>
                                    <p className="text-sm font-bold text-[#2A2A2C]">Код: {room.code}</p>
                                    <p className="text-xs text-gray-600 font-medium">
                                      {new Date(room.createdAt).toLocaleString('ru-RU')}
                                    </p>
                                  </div>
                                  <div className="text-right">
                                    <p className="text-sm text-gray-600 font-medium">
                                      Участников: {room.participations.length}
                                    </p>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  
                  <div className="space-y-6">
                    {history.map((participation: any) => {
                      const isSolo = !participation.room || participation.room === null;
                      const percentage = participation.totalQuestions > 0 
                        ? Math.round((participation.correctAnswers / participation.totalQuestions) * 100)
                        : 0;
                      const isExpanded = expandedParticipation === participation.id;
                      const participationRoomResults = roomResults.get(participation.id) || [];
                      const participationQuestionResults = questionResults.get(participation.id) || [];

                      const getRankColor = (rank: number) => {
                        if (rank === 1) return 'bg-yellow-100 border-yellow-500 text-yellow-900';
                        if (rank === 2) return 'bg-gray-100 border-gray-400 text-gray-900';
                        if (rank === 3) return 'bg-orange-100 border-orange-500 text-orange-900';
                        return 'bg-white border-gray-200 text-gray-900';
                      };

                      const getRankEmoji = (rank: number) => {
                        if (rank === 1) return '🥇';
                        if (rank === 2) return '🥈';
                        if (rank === 3) return '🥉';
                        return `${rank}.`;
                      };

                      return (
                        <div key={participation.id} className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl transition-all duration-200">
                          <div className="flex justify-between items-start mb-5">
                            <div>
                              <div className="flex items-center gap-2 mb-2">
                                <h3 className="text-xl font-bold text-[#2A2A2C]">
                                  {participation.quiz.title}
                                </h3>
                                <span className={`px-3 py-1 rounded-xl text-xs font-bold ${
                                  isSolo 
                                    ? 'bg-purple-100 text-purple-700' 
                                    : 'bg-[#64B5F6]/20 text-[#64B5F6]'
                                }`}>
                                  {isSolo ? 'Соло' : 'Комната'}
                                </span>
                              </div>
                              <p className="text-sm text-gray-600 font-medium">
                                Категория: {participation.quiz.category}
                              </p>
                              <p className="text-sm text-gray-600 font-medium">
                                Организатор: {participation.quiz.creator.name}
                              </p>
                              {!isSolo && participation.room && (
                                <p className="text-sm text-gray-600 font-medium">
                                  Код комнаты: {participation.room.code}
                                </p>
                              )}
                            </div>
                            <div className="text-right">
                              <p className="text-sm text-gray-500 font-medium">
                                {new Date(participation.joinedAt).toLocaleDateString('ru-RU')}
                              </p>
                              <p className="text-xs text-gray-500 font-medium">
                                {new Date(participation.joinedAt).toLocaleTimeString('ru-RU')}
                              </p>
                            </div>
                          </div>

                          <div className="grid grid-cols-3 gap-4 mb-5">
                            <div className="bg-[#64B5F6]/10 rounded-xl p-4">
                              <p className="text-sm text-gray-600 mb-1 font-medium">Баллы</p>
                              <p className="text-2xl font-bold text-[#64B5F6]">{participation.score}</p>
                            </div>
                            <div className="bg-green-50 rounded-xl p-4">
                              <p className="text-sm text-gray-600 mb-1 font-medium">Правильных</p>
                              <p className="text-2xl font-bold text-green-600">
                                {participation.correctAnswers}/{participation.totalQuestions}
                              </p>
                            </div>
                            <div className="bg-[#FF9F66]/10 rounded-xl p-4">
                              <p className="text-sm text-gray-600 mb-1 font-medium">Процент</p>
                              <p className="text-2xl font-bold text-[#FF9F66]">
                                {percentage}%
                              </p>
                            </div>
                          </div>

                          {}
                          <button
                            onClick={() => loadParticipationDetails(participation)}
                            className="w-full px-4 py-3 bg-[#64B5F6] text-white text-sm font-bold rounded-xl hover:bg-[#42A5F5] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
                          >
                            {isExpanded ? 'Скрыть детали' : 'Показать детали'}
                          </button>

                          {}
                          {isExpanded && (
                            <div className="mt-6 space-y-6">
                              {}
                              {!isSolo && participationRoomResults.length > 0 && (
                                <div className="border-t border-gray-100 pt-6">
                                  <h3 className="text-2xl font-bold text-[#2A2A2C] mb-5">Таблица лидеров</h3>
                                  <div className="space-y-3">
                                    {participationRoomResults.map((result) => {
                                      const resultPercentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);
                                      const isCurrentUser = result.userId === user?.id;

                                      return (
                                        <div
                                          key={result.userId}
                                          className={`flex items-center justify-between p-5 rounded-xl border-2 ${getRankColor(
                                            result.rank
                                          )} ${isCurrentUser ? 'ring-2 ring-[#64B5F6]' : ''} transition-all duration-200`}
                                        >
                                          <div className="flex items-center gap-4">
                                            <span className="text-3xl font-bold w-12 text-center">
                                              {getRankEmoji(result.rank)}
                                            </span>
                                            <div>
                                              <p className="font-bold text-lg">
                                                {result.userName}
                                                {isCurrentUser && (
                                                  <span className="ml-2 text-sm text-[#64B5F6] font-bold">(Вы)</span>
                                                )}
                                              </p>
                                              <p className="text-sm text-gray-600 font-medium">
                                                {result.correctAnswers} из {result.totalQuestions} правильных ({resultPercentage}%)
                                              </p>
                                            </div>
                                          </div>
                                          <div className="text-right">
                                            <p className="text-2xl font-bold text-[#2A2A2C]">{result.score} баллов</p>
                                            <p className="text-sm text-gray-600 font-medium">
                                              {Math.floor(result.totalTime / 60)}:{(result.totalTime % 60).toString().padStart(2, '0')} мин
                                            </p>
                                          </div>
                                        </div>
                                      );
                                    })}
                                  </div>
                                </div>
                              )}

                              {}
                              {participationQuestionResults.length > 0 && (
                                <div className="border-t border-gray-100 pt-6">
                                  <h3 className="text-2xl font-bold text-[#2A2A2C] mb-5">Ваши ответы</h3>
                                  <div className="space-y-5">
                                    {participationQuestionResults.map((question, index) => (
                                      <div
                                        key={question.questionId}
                                        className={`p-6 rounded-xl border-2 ${
                                          question.isCorrect
                                            ? 'border-green-500 bg-green-50'
                                            : 'border-red-500 bg-red-50'
                                        }`}
                                      >
                                        <div className="flex items-start justify-between mb-4">
                                          <h4 className="text-lg font-bold text-[#2A2A2C]">
                                            Вопрос {index + 1}: {question.questionText}
                                          </h4>
                                          <span
                                            className={`px-3 py-1.5 rounded-xl text-sm font-bold ${
                                              question.isCorrect
                                                ? 'bg-green-600 text-white'
                                                : 'bg-red-600 text-white'
                                            }`}
                                          >
                                            {question.isCorrect ? '✓ Правильно' : '✗ Неправильно'}
                                          </span>
                                        </div>

                                        {question.imageUrl && (
                                          <div className="mb-4">
                                            <img
                                              src={question.imageUrl}
                                              alt="Question"
                                              className="max-h-48 object-contain rounded-xl"
                                            />
                                          </div>
                                        )}

                                        <div className="space-y-3">
                                          <div>
                                            <p className="text-sm font-bold text-[#2A2A2C] mb-2">Ваш ответ:</p>
                                            <div className="flex flex-wrap gap-2">
                                              {question.userAnswers.length > 0 ? (
                                                question.userAnswers.map((answer) => (
                                                  <span
                                                    key={answer.id}
                                                    className={`px-3 py-1.5 rounded-xl font-medium ${
                                                      question.isCorrect
                                                        ? 'bg-green-200 text-green-900'
                                                        : 'bg-red-200 text-red-900'
                                                    }`}
                                                  >
                                                    {answer.text}
                                                  </span>
                                                ))
                                              ) : (
                                                <span className="px-3 py-1.5 rounded-xl bg-gray-200 text-gray-700 italic font-medium">
                                                  Не ответили
                                                </span>
                                              )}
                                            </div>
                                          </div>

                                          {!question.isCorrect && (
                                            <div>
                                              <p className="text-sm font-bold text-[#2A2A2C] mb-2">
                                                Правильный ответ:
                                              </p>
                                              <div className="flex flex-wrap gap-2">
                                                {question.correctAnswers.map((answer) => (
                                                  <span
                                                    key={answer.id}
                                                    className="px-3 py-1.5 rounded-xl bg-green-200 text-green-900 font-medium"
                                                  >
                                                    {answer.text}
                                                  </span>
                                                ))}
                                              </div>
                                            </div>
                                          )}
                                        </div>
                                      </div>
                                    ))}
                                  </div>
                                </div>
                              )}
                            </div>
                          )}

                          {participation.room?.status === 'COMPLETED' && (
                            <div className="mt-4 pt-4 border-t border-gray-100">
                              <p className="text-sm text-gray-600 font-medium">
                                Статус: <span className="text-green-600 font-bold">Завершен</span>
                              </p>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
