'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'PARTICIPANT' as 'ORGANIZER' | 'PARTICIPANT',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    
    if (api.isAuthenticated()) {
      router.replace('/dashboard');
    }
  }, [router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await api.register(formData);
      router.replace('/dashboard'); 
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка регистрации');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0] relative px-4 py-8">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-white rounded-2xl shadow-md p-8 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#64B5F6] rounded-3xl mx-auto mb-4"></div>
            <h1 className="text-3xl font-bold text-[#2A2A2C] mb-2">
              Регистрация
            </h1>
            <p className="text-gray-600 font-medium">
              Создайте аккаунт для участия в квизах
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-2xl shadow-sm animate-shake">
              <p className="text-sm font-medium text-red-900">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Имя
              </label>
              <input
                id="name"
                type="text"
                required
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                placeholder="Введите ваше имя"
              />
            </div>

            <div>
              <label htmlFor="email" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Email
              </label>
              <input
                id="email"
                type="email"
                required
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                placeholder="your@email.com"
              />
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Пароль
              </label>
              <input
                id="password"
                type="password"
                required
                minLength={8}
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                placeholder="Минимум 8 символов"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-[#2A2A2C] mb-3">
                Роль
              </label>
              <div className="grid grid-cols-2 gap-4">
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'PARTICIPANT' })}
                  className={`p-4 border-2 rounded-xl transition-all duration-200 ${
                    formData.role === 'PARTICIPANT'
                      ? 'border-[#64B5F6] bg-[#64B5F6]/10 text-[#64B5F6]'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="font-bold">Участник</div>
                  <div className="text-xs text-gray-500 mt-1 font-medium">
                    Проходить квизы
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, role: 'ORGANIZER' })}
                  className={`p-4 border-2 rounded-xl transition-all duration-200 ${
                    formData.role === 'ORGANIZER'
                      ? 'border-[#FF9F66] bg-[#FF9F66]/10 text-[#FF9F66]'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-sm'
                  }`}
                >
                  <div className="font-bold">Организатор</div>
                  <div className="text-xs text-gray-500 mt-1 font-medium">
                    Создавать квизы
                  </div>
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#64B5F6] text-white py-3 px-4 rounded-xl font-bold hover:bg-[#42A5F5] active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? 'Регистрация...' : 'Зарегистрироваться'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600 font-medium">
            Уже есть аккаунт?{' '}
            <Link href="/auth/login" className="text-[#64B5F6] hover:text-[#42A5F5] font-bold transition-colors duration-200">
              Войти
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
