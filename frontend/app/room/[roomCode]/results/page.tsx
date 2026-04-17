'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';

interface ParticipantResult {
  userId: string;
  userName: string;
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  totalTime: number;
  rank: number;
}

interface QuestionResult {
  questionId: string;
  questionText: string;
  questionType: string;
  imageUrl?: string;
  userAnswers: { id: string; text: string }[];
  correctAnswers: { id: string; text: string }[];
  isCorrect: boolean;
}

export default function RoomResultsPage() {
  const router = useRouter();
  const params = useParams();
  const roomCode = params.roomCode as string;

  const [results, setResults] = useState<ParticipantResult[]>([]);
  const [myDetails, setMyDetails] = useState<QuestionResult[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const user = api.getStoredUser();

  useEffect(() => {
    const loadResults = async () => {
      try {
        
        const data = await api.getRoomResults(roomCode);
        setResults(data.results);
        
        
        if (user && data.myParticipationId) {
          const details = await api.getQuizResult(data.quizId, data.myParticipationId);
          setMyDetails(details.questions);
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка загрузки результатов');
      } finally {
        setLoading(false);
      }
    };

    loadResults();
  }, [roomCode]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-gray-200 border-t-[#FF9F66] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#2A2A2C] text-sm font-medium">Загрузка результатов</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <p className="text-red-600 mb-4 font-medium">{error}</p>
          <button
            onClick={() => router.replace('/dashboard')}
            className="px-6 py-3 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold shadow-md hover:shadow-lg"
          >
            Вернуться на главную
          </button>
        </div>
      </div>
    );
  }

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
    <div className="min-h-screen bg-[#FDF8F0] relative">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-[#2A2A2C]">Результаты квиза</h1>
            <button
              onClick={() => router.replace('/dashboard')}
              className="px-4 py-2 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold"
            >
              Вернуться на главную
            </button>
          </div>
        </div>
      </nav>

      <main className="relative max-w-6xl mx-auto px-6 lg:px-8 py-12">
        {}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-[#2A2A2C] mb-6">Рейтинг участников</h2>
          <div className="space-y-3">
            {results.map((result) => {
              const percentage = Math.round((result.correctAnswers / result.totalQuestions) * 100);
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
                        {result.correctAnswers} из {result.totalQuestions} правильных ({percentage}%)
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

        {}
        {myDetails.length > 0 && (
          <div className="bg-white rounded-2xl shadow-md p-8">
            <h2 className="text-3xl font-bold text-[#2A2A2C] mb-6">Ваши ответы</h2>
            <div className="space-y-6">
              {myDetails.map((question, index) => (
                <div
                  key={question.questionId}
                  className={`p-6 rounded-xl border-2 ${
                    question.isCorrect
                      ? 'border-green-500 bg-green-50'
                      : 'border-red-500 bg-red-50'
                  }`}
                >
                  <div className="flex items-start justify-between mb-4">
                    <h3 className="text-lg font-bold text-[#2A2A2C]">
                      Вопрос {index + 1}: {question.questionText}
                    </h3>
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
      </main>
    </div>
  );
}
