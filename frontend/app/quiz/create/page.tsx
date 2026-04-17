'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function CreateQuizPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: '',
    category: '',
    timePerQuestion: 30,
  });
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const quiz = await api.createQuiz(formData);
      router.push(`/quiz/${quiz.id}/edit`);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка создания квиза');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F0] relative">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <nav className="bg-white/90 backdrop-blur-sm shadow-sm">
        <div className="max-w-6xl mx-auto px-6 lg:px-8">
          <div className="flex justify-between h-16 items-center">
            <h1 className="text-xl font-bold text-[#2A2A2C]">Создание квиза</h1>
            <button
              onClick={() => router.push('/dashboard')}
              className="px-4 py-2 text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200 font-medium"
            >
              ← Назад
            </button>
          </div>
        </div>
      </nav>

      <main className="relative max-w-3xl mx-auto px-6 lg:px-8 py-12">
        <div className="bg-white rounded-2xl shadow-md p-8 animate-fade-in">
          <h2 className="text-3xl font-bold text-[#2A2A2C] mb-6">Настройки квиза</h2>

          {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-2xl shadow-sm animate-shake">
              <p className="text-sm font-medium text-red-900">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="title" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Название квиза
              </label>
              <input
                type="text"
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                placeholder="Введите название квиза"
                required
              />
            </div>

            <div>
              <label htmlFor="category" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Категория
              </label>
              <select
                id="category"
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] font-medium"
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
              <label htmlFor="timePerQuestion" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Время на вопрос (секунды)
              </label>
              <input
                type="number"
                id="timePerQuestion"
                value={formData.timePerQuestion}
                onChange={(e) => setFormData({ ...formData, timePerQuestion: parseInt(e.target.value) })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                min="5"
                max="300"
                required
              />
              <p className="mt-2 text-sm text-gray-500 font-medium">
                Рекомендуется: 15-60 секунд
              </p>
            </div>

            <div className="flex gap-3 pt-4">
              <button
                type="submit"
                disabled={loading}
                className="flex-1 px-6 py-3 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
              >
                {loading ? 'Создание...' : 'Создать квиз'}
              </button>
              <button
                type="button"
                onClick={() => router.push('/dashboard')}
                className="px-6 py-3 bg-gray-200 text-[#2A2A2C] rounded-xl hover:bg-gray-300 active:scale-98 transition-all duration-200 font-bold"
              >
                Отмена
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
