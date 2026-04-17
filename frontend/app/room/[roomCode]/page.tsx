'use client';

import { useEffect, useState, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api, Quiz, Question } from '@/lib/api';
import { io, Socket } from 'socket.io-client';

interface Participant {
  userId: string;
  userName: string;
  isHost: boolean;
  finished?: boolean;
}

interface RoomState {
  status: 'WAITING' | 'IN_PROGRESS' | 'COMPLETED';
  participants: Participant[];
  quizId: string;
  hostId: string;
}

export default function RoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomCode = params.roomCode as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [roomState, setRoomState] = useState<RoomState | null>(null);
  const [currentQuestion, setCurrentQuestion] = useState<Question | null>(null);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<string[]>([]);
  const [timeLeft, setTimeLeft] = useState(0);
  const [socket, setSocket] = useState<Socket | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isFinished, setIsFinished] = useState(false);
  const [waitingForOthers, setWaitingForOthers] = useState(false);
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const user = api.getStoredUser();
  const isHost = user?.id === roomState?.hostId;

  useEffect(() => {
    const connectToRoom = async () => {
      try {
        if (!user) {
          setError('Пользователь не авторизован');
          return;
        }

        
        const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const newSocket = io(API_URL);
        setSocket(newSocket);

        
        newSocket.emit('join-room', {
          roomCode,
          userId: user.id,
          userName: user.name,
        });

        
        newSocket.on('room-state', async (data: RoomState) => {
          setRoomState(data);
          
          if (data.quizId) {
            await loadQuiz(data.quizId);
          }
          setLoading(false);
        });

        newSocket.on('participant-joined', (data: any) => {
          setRoomState((prev) => {
            if (!prev) return prev;
            const exists = prev.participants.find((p) => p.userId === data.participant.userId);
            if (exists) return prev;
            return {
              ...prev,
              participants: [...prev.participants, data.participant],
            };
          });
        });

        newSocket.on('participant-left', (data: any) => {
          setRoomState((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              participants: prev.participants.filter((p) => p.userId !== data.participantId),
            };
          });
        });

        newSocket.on('participant-removed', (data: any) => {
          if (data.userId === user.id) {
            setError('Вы были удалены из комнаты');
            newSocket.disconnect();
          }
        });

        newSocket.on('quiz-started', (data: any) => {
          setRoomState((prev) => prev ? { ...prev, status: 'IN_PROGRESS' } : prev);
          setCurrentQuestion(data.question);
          setCurrentQuestionIndex(0);
          setTimeLeft(data.question.timeLimit);
          setSelectedAnswers([]);
        });

        newSocket.on('next-question', (data: any) => {
          setCurrentQuestion(data.question);
          setCurrentQuestionIndex(data.questionNumber - 1);
          setTimeLeft(data.question.timeLimit);
          
        });

        newSocket.on('participant-finished', (data: any) => {
          setRoomState((prev) => {
            if (!prev) return prev;
            return {
              ...prev,
              participants: prev.participants.map((p) =>
                p.userId === data.userId ? { ...p, finished: true } : p
              ),
            };
          });
        });

        newSocket.on('all-finished', () => {
          router.push(`/room/${roomCode}/results`);
        });

        newSocket.on('error', (data: any) => {
          setError(data.message);
        });

        setLoading(false);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка подключения');
        setLoading(false);
      }
    };

    const loadQuiz = async (quizId: string) => {
      try {
        const quizData = await api.getQuizById(quizId);
        setQuiz(quizData);
      } catch (error) {
        console.error('Error loading quiz:', error);
      }
    };

    connectToRoom();

    return () => {
      if (socket) {
        socket.disconnect();
      }
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [roomCode]);

  
  useEffect(() => {
    if (roomState?.status === 'IN_PROGRESS' && timeLeft > 0 && !isFinished) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            
            handleSubmitAnswer();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => {
        if (timerRef.current) {
          clearInterval(timerRef.current);
        }
      };
    }
  }, [roomState?.status, timeLeft, isFinished]);

  const handleStartQuiz = () => {
    if (!socket || !roomCode) return;
    socket.emit('start-quiz', { roomCode });
  };

  const handleStartSolo = () => {
    if (!quiz) return;
    router.push(`/quiz/${quiz.id}/solo`);
  };

  const handleRemoveParticipant = (participantId: string) => {
    if (!socket || !roomCode) return;
    if (!confirm('Вы уверены, что хотите удалить этого участника?')) {
      return;
    }
    socket.emit('remove-participant', { roomCode, participantId });
  };

  const handleAnswerSelect = (optionId: string) => {
    if (!currentQuestion) return;

    const isMultiple = currentQuestion.type.includes('MULTIPLE');

    if (isMultiple) {
      setSelectedAnswers((prev) => {
        const newAnswers = prev.includes(optionId)
          ? prev.filter((id) => id !== optionId)
          : [...prev, optionId];
        console.log('Selected answers updated (multiple):', newAnswers);
        return newAnswers;
      });
    } else {
      console.log('Selected answer (single):', [optionId]);
      setSelectedAnswers([optionId]);
    }
  };

  const handleSubmitAnswer = () => {
    if (!socket || !roomCode || !currentQuestion || !user) return;

    console.log('=== SUBMITTING ANSWER ===');
    console.log('Selected answers:', selectedAnswers);
    console.log('Question ID:', currentQuestion.id);

    
    socket.emit('submit-answer', {
      roomCode,
      questionId: currentQuestion.id,
      answerIds: selectedAnswers,
      userId: user.id,
    });

    
    setSelectedAnswers([]);

    
    socket.emit('next-question', { roomCode, userId: user.id });
  };

  const handleFinishQuiz = () => {
    if (!socket || !roomCode || !currentQuestion || !user) return;

    console.log('=== FINISHING QUIZ ===');
    console.log('Selected answers for last question:', selectedAnswers);

    
    socket.emit('submit-answer', {
      roomCode,
      questionId: currentQuestion.id,
      answerIds: selectedAnswers,
      userId: user.id,
    });

    
    setSelectedAnswers([]);

    
    setIsFinished(true);
    setWaitingForOthers(true);
    
    
    socket.emit('participant-finished', { roomCode, userId: user.id });
  };

  const copyRoomCode = () => {
    navigator.clipboard.writeText(roomCode);
    alert('Код комнаты скопирован!');
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
        <div className="text-center">
          <div className="w-12 h-12 border-3 border-gray-200 border-t-[#FF9F66] rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[#2A2A2C] text-sm font-medium">Подключение к комнате</p>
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

  
  if (roomState?.status === 'WAITING') {
    const canStartQuiz = isHost && roomState.participants.length > 1;
    const canStartSolo = isHost && roomState.participants.length === 1;

    return (
      <div className="min-h-screen bg-[#FDF8F0] relative">
        {}
        <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

        <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
          <div className="max-w-6xl mx-auto px-6 lg:px-8">
            <div className="flex justify-between h-16 items-center">
              <h1 className="text-xl font-bold text-[#2A2A2C]">Комната: {roomCode}</h1>
              <button
                onClick={() => router.replace('/dashboard')}
                className="px-4 py-2 text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200 font-medium"
              >
                ← Назад
              </button>
            </div>
          </div>
        </nav>

        <main className="relative max-w-4xl mx-auto px-6 lg:px-8 py-12">
          <div className="bg-white rounded-2xl shadow-md p-8 animate-fade-in">
            <div className="bg-[#FF9F66]/10 border-2 border-[#FF9F66] rounded-xl p-6 mb-6">
              <p className="text-sm text-gray-600 mb-2 font-medium">Код комнаты:</p>
              <div className="flex items-center gap-4">
                <p className="text-4xl font-bold text-[#FF9F66] tracking-wider">{roomCode}</p>
                <button
                  onClick={copyRoomCode}
                  className="px-4 py-2 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold"
                >
                  Копировать
                </button>
              </div>
              <p className="text-sm text-gray-600 mt-3 font-medium">
                Поделитесь этим кодом с другими участниками
              </p>
            </div>

            <div className="mb-6">
              <h3 className="text-xl font-bold text-[#2A2A2C] mb-4">
                Участники ({roomState.participants.length}/5)
              </h3>
              <div className="space-y-2">
                {roomState.participants.map((participant) => (
                  <div
                    key={participant.userId}
                    className="flex justify-between items-center p-4 bg-gray-50 rounded-xl"
                  >
                    <div>
                      <p className="font-bold text-[#2A2A2C]">{participant.userName}</p>
                      {participant.isHost && (
                        <span className="text-xs text-[#FF9F66] font-bold">Хост</span>
                      )}
                    </div>
                    {isHost && !participant.isHost && (
                      <button
                        onClick={() => handleRemoveParticipant(participant.userId)}
                        className="px-3 py-1.5 bg-red-500 text-white rounded-xl hover:bg-red-600 active:scale-98 transition-all duration-200 text-sm font-bold"
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {!isHost && (
              <div className="text-center py-8">
                <p className="text-gray-600 text-lg font-medium">Ожидание начала квиза...</p>
              </div>
            )}

            {isHost && (
              <div className="space-y-3">
                {canStartQuiz && (
                  <button
                    onClick={handleStartQuiz}
                    className="w-full px-6 py-4 bg-green-600 text-white rounded-xl hover:bg-green-700 active:scale-98 transition-all duration-200 font-bold text-lg shadow-md hover:shadow-lg"
                  >
                    Начать квиз
                  </button>
                )}
                {canStartSolo && (
                  <button
                    onClick={handleStartSolo}
                    className="w-full px-6 py-4 bg-[#64B5F6] text-white rounded-xl hover:bg-[#42A5F5] active:scale-98 transition-all duration-200 font-bold text-lg shadow-md hover:shadow-lg"
                  >
                    Начать соло
                  </button>
                )}
                {!canStartQuiz && !canStartSolo && (
                  <p className="text-center text-gray-600 font-medium">
                    Ожидание других участников...
                  </p>
                )}
              </div>
            )}
          </div>
        </main>
      </div>
    );
  }

  
  if (roomState?.status === 'IN_PROGRESS') {
    if (waitingForOthers) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0] relative">
          {}
          <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

          <div className="text-center relative z-10">
            <div className="animate-pulse text-6xl mb-4">⏳</div>
            <h2 className="text-2xl font-bold text-[#2A2A2C] mb-2">
              Ожидание других участников...
            </h2>
            <p className="text-gray-600 font-medium">
              Вы завершили квиз. Дождитесь, пока остальные участники закончат.
            </p>
            <div className="mt-6 bg-white rounded-2xl shadow-md p-6 inline-block">
              <h3 className="text-lg font-bold text-[#2A2A2C] mb-3">Статус участников:</h3>
              <div className="space-y-2">
                {roomState.participants.map((p) => (
                  <div key={p.userId} className="flex items-center justify-center gap-2">
                    <span className="font-medium text-[#2A2A2C]">{p.userName}</span>
                    {p.finished ? (
                      <span className="text-green-600 font-bold">✓ Завершил</span>
                    ) : (
                      <span className="text-gray-400 font-medium">⏳ В процессе</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      );
    }

    if (!currentQuestion || !quiz) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
          <div className="text-center">
            <div className="w-12 h-12 border-3 border-gray-200 border-t-[#FF9F66] rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-[#2A2A2C] text-sm font-medium">Загрузка вопроса</p>
          </div>
        </div>
      );
    }

    const isLastQuestion = currentQuestionIndex === (quiz.questions?.length || 0) - 1;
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
                  Вопрос {currentQuestionIndex + 1} из {quiz.questions?.length || 0}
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
            {}
            <div className="mb-6">
              <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
                <div
                  className="bg-[#64B5F6] h-2 rounded-full transition-all duration-300"
                  style={{
                    width: `${((currentQuestionIndex + 1) / (quiz.questions?.length || 1)) * 100}%`,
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
              onClick={isLastQuestion ? handleFinishQuiz : handleSubmitAnswer}
              disabled={selectedAnswers.length === 0}
              className="w-full px-6 py-4 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {isLastQuestion ? 'Завершить квиз' : 'Следующий вопрос'}
            </button>
          </div>

          {}
          <div className="mt-6 bg-white rounded-xl shadow-md p-4">
            <h3 className="font-bold text-[#2A2A2C] mb-2">Участники:</h3>
            <div className="flex flex-wrap gap-2">
              {roomState.participants.map((p) => (
                <span
                  key={p.userId}
                  className={`px-3 py-1.5 rounded-xl text-sm font-medium ${
                    p.finished
                      ? 'bg-green-100 text-green-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}
                >
                  {p.userName} {p.finished && '✓'}
                </span>
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return null;
}
