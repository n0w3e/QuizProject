'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    email: '',
    password: '',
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
      await api.login(formData);
      router.replace('/dashboard'); 
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка входа');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0] relative px-4">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full relative z-10">
        <div className="bg-white rounded-2xl shadow-md p-8 animate-fade-in">
          <div className="text-center mb-8">
            <div className="w-16 h-16 bg-[#FF9F66] rounded-3xl mx-auto mb-4"></div>
            <h1 className="text-3xl font-bold text-[#2A2A2C] mb-2">
              Вход
            </h1>
            <p className="text-gray-600 font-medium">
              Войдите в свой аккаунт
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-2xl shadow-sm animate-shake">
              <p className="text-sm font-medium text-red-900">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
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
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                className="w-full px-5 py-3 bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 font-medium"
                placeholder="Введите пароль"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-[#FF9F66] text-white py-3 px-4 rounded-xl font-bold hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? 'Вход...' : 'Войти'}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-gray-600 font-medium">
            Нет аккаунта?{' '}
            <Link href="/auth/register" className="text-[#FF9F66] hover:text-[#FF8A47] font-bold transition-colors duration-200">
              Зарегистрироваться
            </Link>
          </div>

          <div className="mt-8 p-4 bg-[#64B5F6]/10 rounded-xl">
            <p className="text-sm text-[#2A2A2C] font-bold mb-2">Тестовые аккаунты:</p>
            <div className="text-xs text-gray-600 space-y-1 font-medium">
              <p>Организатор: organizer@example.com</p>
              <p>Участник: participant1@example.com</p>
              <p className="mt-2">Пароль для всех: password123</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
