'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api, Quiz, Question } from '@/lib/api';

export default function SoloQuizPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [answers, setAnswers] = useState<Map<string, string[]>>(new Map());
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [quizCompleted, setQuizCompleted] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const quizData = await api.getQuizById(quizId);
        setQuiz(quizData);
        if (quizData.questions && quizData.questions.length > 0) {
          setTimeLeft(quizData.questions[0].timeLimit);
        }
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка загрузки квиза');
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [quizId]);

  useEffect(() => {
    if (!quiz || quizCompleted) return;

    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          handleNextQuestion();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [currentQuestionIndex, quiz, quizCompleted]);

  const handleAnswerSelect = (optionId: string) => {
    if (!quiz?.questions) return;
    
    const currentQuestion = quiz.questions[currentQuestionIndex];
    const isMultiple = currentQuestion.type.includes('MULTIPLE');

    if (isMultiple) {
      setSelectedAnswers((prev) =>
        prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId]
      );
    } else {
      setSelectedAnswers([optionId]);
    }
  };

  const handleNextQuestion = () => {
    if (!quiz?.questions) return;

    
    const currentQuestion = quiz.questions[currentQuestionIndex];
    const newAnswers = new Map(answers);
    newAnswers.set(currentQuestion.id, selectedAnswers);
    setAnswers(newAnswers);

    
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1);
      setSelectedAnswers([]);
      setTimeLeft(quiz.questions[currentQuestionIndex + 1].timeLimit);
    } else {
      
      completeQuiz(newAnswers);
    }
  };

  const completeQuiz = async (finalAnswers: Map<string, string[]>) => {
    setQuizCompleted(true);
    
    try {
      
      const result = await api.submitSoloQuiz(quizId, Object.fromEntries(finalAnswers));
      
      
      router.replace(`/quiz/${quizId}/result/${result.participationId}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка отправки результатов');
    }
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

  if (error || !quiz || !quiz.questions || quiz.questions.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <p className="text-red-600 mb-4 font-medium">{error || 'Квиз не найден или не содержит вопросов'}</p>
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

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const isMultiple = currentQuestion.type.includes('MULTIPLE');

  return (
    <div className="min-h-screen bg-[#FDF8F0] relative">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-[#2A2A2C]">{quiz.title}</h1>
            <div className="flex items-center gap-4">
              <span className="text-[#2A2A2C] font-medium">
                Вопрос {currentQuestionIndex + 1} из {quiz.questions.length}
              </span>
              <div className={`text-2xl font-bold ${timeLeft <= 5 ? 'text-red-600' : 'text-[#64B5F6]'}`}>
                {timeLeft}с
              </div>
            </div>
          </div>
        </div>
      </nav>

      <main className="relative max-w-4xl mx-auto px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-md p-8 animate-fade-in">
          <div className="mb-6">
            <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
              <div
                className="bg-[#64B5F6] h-2 rounded-full transition-all duration-300"
                style={{
                  width: `${((currentQuestionIndex + 1) / quiz.questions.length) * 100}%`,
                }}
              ></div>
            </div>
          </div>

          <h2 className="text-2xl font-bold text-[#2A2A2C] mb-6">{currentQuestion.text}</h2>

          {currentQuestion.imageUrl && (
            <div className="mb-6">
              <img
                src={currentQuestion.imageUrl}
                alt="Вопрос"
                className="max-w-full h-auto rounded-xl"
              />
            </div>
          )}

          <p className="text-sm text-gray-600 mb-4 font-medium">
            {isMultiple ? 'Выберите все правильные ответы' : 'Выберите один правильный ответ'}
          </p>

          <div className="space-y-3 mb-8">
            {currentQuestion.options.map((option) => (
              <button
                key={option.id}
                onClick={() => handleAnswerSelect(option.id)}
                className={`w-full p-4 text-left rounded-xl border-2 transition-all duration-200 ${
                  selectedAnswers.includes(option.id)
                    ? 'border-[#64B5F6] bg-[#64B5F6]/10'
                    : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all duration-200 ${
                      selectedAnswers.includes(option.id)
                        ? 'border-[#64B5F6] bg-[#64B5F6]'
                        : 'border-gray-300'
                    }`}
                  >
                    {selectedAnswers.includes(option.id) && (
                      <svg
                        className="w-4 h-4 text-white"
                        fill="none"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path d="M5 13l4 4L19 7"></path>
                      </svg>
                    )}
                  </div>
                  <span className="text-[#2A2A2C] font-medium">{option.text}</span>
                </div>
              </button>
            ))}
          </div>

          <button
            onClick={handleNextQuestion}
            disabled={selectedAnswers.length === 0}
            className="w-full px-6 py-4 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
          >
            {currentQuestionIndex < quiz.questions.length - 1 ? 'Следующий вопрос' : 'Завершить квиз'}
          </button>
        </div>
      </main>
    </div>
  );
}
