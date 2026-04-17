'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';

interface QuestionResult {
  questionId: string;
  questionText: string;
  questionType: string;
  imageUrl?: string;
  userAnswers: { id: string; text: string }[];
  correctAnswers: { id: string; text: string }[];
  isCorrect: boolean;
}

interface QuizResult {
  quiz: {
    id: string;
    title: string;
    category: string;
  };
  participation: {
    id: string;
    correctAnswers: number;
    totalQuestions: number;
    score: number;
    joinedAt: string;
  };
  questions: QuestionResult[];
}

export default function ResultPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.id as string;
  const participationId = params.participationId as string;

  const [result, setResult] = useState<QuizResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const loadResult = async () => {
      try {
        const resultData = await api.getQuizResult(quizId, participationId);
        setResult(resultData);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка загрузки результатов');
      } finally {
        setLoading(false);
      }
    };

    loadResult();
  }, [quizId, participationId]);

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

  if (error || !result) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <p className="text-red-600 mb-4 font-medium">{error || 'Результаты не найдены'}</p>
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

  const percentage = Math.round(
    (result.participation.correctAnswers / result.participation.totalQuestions) * 100
  );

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
              className="px-4 py-2 text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200 font-medium"
            >
              ← На главную
            </button>
          </div>
        </div>
      </nav>

      <main className="relative max-w-4xl mx-auto px-6 lg:px-8 py-12">
        {}
        <div className="bg-white rounded-2xl shadow-md p-8 mb-6 animate-fade-in">
          <h2 className="text-3xl font-bold text-[#2A2A2C] mb-2">{result.quiz.title}</h2>
          <p className="text-gray-600 mb-6 font-medium">Категория: {result.quiz.category}</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="bg-[#64B5F6]/10 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-600 mb-2 font-medium">Правильных ответов</p>
              <p className="text-4xl font-bold text-[#64B5F6]">
                {result.participation.correctAnswers}/{result.participation.totalQuestions}
              </p>
            </div>

            <div className="bg-green-50 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-600 mb-2 font-medium">Процент правильных</p>
              <p className="text-4xl font-bold text-green-600">{percentage}%</p>
            </div>

            <div className="bg-[#FF9F66]/10 rounded-xl p-6 text-center">
              <p className="text-sm text-gray-600 mb-2 font-medium">Баллы</p>
              <p className="text-4xl font-bold text-[#FF9F66]">{result.participation.score}</p>
            </div>
          </div>
        </div>

        {}
        <div className="space-y-6">
          <h3 className="text-2xl font-bold text-[#2A2A2C]">Детальные результаты</h3>

          {result.questions.map((question, index) => (
            <div
              key={question.questionId}
              className={`bg-white rounded-2xl shadow-md p-6 border-l-4 ${
                question.isCorrect ? 'border-green-500' : 'border-red-500'
              }`}
              style={{ 
                animation: 'fadeInUp 0.4s ease-out forwards',
                animationDelay: `${index * 60}ms`,
                opacity: 0
              }}
            >
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-sm font-bold text-gray-500">
                      Вопрос {index + 1}
                    </span>
                    {question.isCorrect ? (
                      <span className="px-3 py-1.5 bg-green-600 text-white rounded-xl text-sm font-bold">
                        ✓ Правильно
                      </span>
                    ) : (
                      <span className="px-3 py-1.5 bg-red-600 text-white rounded-xl text-sm font-bold">
                        ✗ Неправильно
                      </span>
                    )}
                  </div>
                  <h4 className="text-xl font-bold text-[#2A2A2C] mb-3">
                    {question.questionText}
                  </h4>
                </div>
              </div>

              {question.imageUrl && (
                <div className="mb-4">
                  <img
                    src={question.imageUrl}
                    alt="Вопрос"
                    className="max-w-md h-auto rounded-xl"
                  />
                </div>
              )}

              <div className="space-y-3">
                <div>
                  <p className="text-sm font-bold text-[#2A2A2C] mb-2">Ваш ответ:</p>
                  <div className="space-y-2">
                    {question.userAnswers.length > 0 ? (
                      question.userAnswers.map((answer) => (
                        <div
                          key={answer.id}
                          className={`p-3 rounded-xl ${
                            question.isCorrect
                              ? 'bg-green-50 border-2 border-green-200'
                              : 'bg-red-50 border-2 border-red-200'
                          }`}
                        >
                          <p className="text-[#2A2A2C] font-medium">{answer.text}</p>
                        </div>
                      ))
                    ) : (
                      <p className="text-gray-500 italic font-medium">Ответ не дан</p>
                    )}
                  </div>
                </div>

                {!question.isCorrect && (
                  <div>
                    <p className="text-sm font-bold text-[#2A2A2C] mb-2">
                      Правильный ответ:
                    </p>
                    <div className="space-y-2">
                      {question.correctAnswers.map((answer) => (
                        <div
                          key={answer.id}
                          className="p-3 rounded-xl bg-green-50 border-2 border-green-200"
                        >
                          <p className="text-[#2A2A2C] font-medium">{answer.text}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <button
            onClick={() => router.replace('/dashboard')}
            className="px-8 py-4 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold text-lg shadow-md hover:shadow-lg"
          >
            Вернуться на главную
          </button>
        </div>
      </main>
    </div>
  );
}
