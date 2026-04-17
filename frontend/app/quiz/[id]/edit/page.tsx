'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api, Quiz, Question, CreateQuestionData } from '@/lib/api';
import QuestionForm from '@/app/components/QuestionForm';

export default function EditQuizPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.id as string;

  const [quiz, setQuiz] = useState<Quiz | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    timePerQuestion: 30,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showQuestionForm, setShowQuestionForm] = useState(false);

  useEffect(() => {
    const loadQuiz = async () => {
      try {
        const quizData = await api.getQuizById(quizId);
        setQuiz(quizData);
        setFormData({
          title: quizData.title,
          category: quizData.category,
          timePerQuestion: quizData.timePerQuestion,
        });
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка загрузки квиза');
      } finally {
        setLoading(false);
      }
    };

    loadQuiz();
  }, [quizId]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);

    try {
      await api.updateQuiz(quizId, formData);
      router.push('/dashboard');
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка обновления квиза');
    } finally {
      setSaving(false);
    }
  };

  const handleAddQuestion = async (data: CreateQuestionData) => {
    try {
      const newQuestion = await api.addQuestion(quizId, data);
      
      
      if (quiz) {
        setQuiz({
          ...quiz,
          questions: [...(quiz.questions || []), newQuestion],
        });
      }
      
      setShowQuestionForm(false);
      setError(null);
    } catch (error) {
      throw error; 
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Вы уверены, что хотите удалить этот вопрос?')) {
      return;
    }

    try {
      await api.deleteQuestion(questionId);
      
      
      if (quiz) {
        setQuiz({
          ...quiz,
          questions: quiz.questions?.filter(q => q.id !== questionId),
        });
      }
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка удаления вопроса');
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-2xl font-bold text-gray-900">Редактирование квиза</h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 text-gray-600 hover:text-gray-900 transition"
            >
              ← Назад
            </button>
          </div>
        </div>
      </nav>

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
            {error}
          </div>
        )}

        <div className="bg-white rounded-2xl shadow-sm p-8 mb-6">
          <h2 className="text-3xl font-bold text-gray-900 mb-6">Настройки квиза</h2>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-medium text-gray-700 mb-2">
                Название квиза
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
                placeholder="Введите название квиза"
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-700 mb-2">
                Категория
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
                required
              >
                <option value="">Выберите категорию</option>
                <option value="Общие знания">Общие знания</option>
                <option value="Наука">Наука</option>
                <option value="История">История</option>
                <option value="География">География</option>
                <option value="Спорт">Спорт</option>
                <option value="Развлечения">Развлечения</option>
                <option value="Технологии">Технологии</option>
                <option value="Искусство">Искусство</option>
                <option value="Другое">Другое</option>
              </select>
            </div>

            <div>
              <label htmlFor="timePerQuestion" className="block text-sm font-medium text-gray-700 mb-2">
                Время на вопрос (секунды)
              </label>
              <input
                type="number"
                id="timePerQuestion"
                value={formData.timePerQuestion}
                onChange={(e) => setFormData({ ...formData, timePerQuestion: parseInt(e.target.value) })}
                className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
                min="5"
                max="300"
                required
              />
              <p className="mt-2 text-sm text-gray-500">
                Рекомендуется: 15-60 секунд
              </p>
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="submit"
                disabled={saving}
                className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {saving ? 'Сохранение...' : 'Сохранить изменения'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-semibold"
              >
                Отмена
              </button>
            </div>
          </form>
        </div>

        <div className="bg-white rounded-2xl shadow-sm p-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-2xl font-bold text-gray-900">
              Вопросы ({quiz?.questions?.length || 0}/25)
            </h3>
            {!showQuestionForm && (quiz?.questions?.length || 0) < 25 && (
              <button
                onClick={() => setShowQuestionForm(true)}
                className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition font-semibold"
              >
                + Добавить вопрос
              </button>
            )}
          </div>

          {showQuestionForm && (
            <div className="mb-6 p-6 bg-gray-50 rounded-xl">
              <h4 className="text-xl font-semibold mb-4">Новый вопрос</h4>
              <QuestionForm
                onSubmit={handleAddQuestion}
                onCancel={() => setShowQuestionForm(false)}
                defaultTimeLimit={formData.timePerQuestion}
              />
            </div>
          )}

          {quiz?.questions && quiz.questions.length > 0 ? (
            <div className="space-y-4">
              {quiz.questions.map((question, index) => (
                <div
                  key={question.id}
                  className="border-2 border-gray-200 rounded-xl p-6 hover:border-blue-500 transition"
                >
                  <div className="flex justify-between items-start mb-3">
                    <h4 className="text-lg font-semibold text-gray-900">
                      Вопрос {index + 1}
                    </h4>
                    <button
                      onClick={() => handleDeleteQuestion(question.id)}
                      className="px-3 py-1 bg-red-500 text-white rounded-lg hover:bg-red-600 transition text-sm"
                    >
                      Удалить
                    </button>
                  </div>
                  <p className="text-gray-700 mb-3">{question.text}</p>
                  <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                    <span>Тип: {question.type.replace(/_/g, ' ')}</span>
                    <span>Время: {question.timeLimit} сек</span>
                  </div>
                  <div className="space-y-2">
                    {question.options.map((option) => (
                      <div
                        key={option.id}
                        className={`px-4 py-2 rounded-lg ${
                          option.isCorrect
                            ? 'bg-green-50 border-2 border-green-500'
                            : 'bg-gray-50 border-2 border-gray-200'
                        }`}
                      >
                        {option.text}
                        {option.isCorrect && (
                          <span className="ml-2 text-green-600 font-semibold">✓</span>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            !showQuestionForm && (
              <div className="text-center py-12">
                <p className="text-gray-500 text-lg mb-4">Вопросов пока нет</p>
                <button
                  onClick={() => setShowQuestionForm(true)}
                  className="px-6 py-3 bg-orange-500 text-white rounded-xl hover:bg-orange-600 transition font-semibold"
                >
                  Добавить первый вопрос
                </button>
              </div>
            )
          )}
        </div>
      </main>
    </div>
  );
}
