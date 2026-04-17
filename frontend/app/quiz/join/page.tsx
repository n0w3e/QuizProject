'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function JoinQuizPage() {
  const router = useRouter();
  const [roomCode, setRoomCode] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!roomCode.trim()) {
      setError('Введите код комнаты');
      return;
    }

    if (roomCode.length !== 6) {
      setError('Код комнаты должен содержать 6 символов');
      return;
    }

    setLoading(true);

    try {
      
      if (!api.isAuthenticated()) {
        router.push('/auth/login');
        return;
      }

      
      router.push(`/room/${roomCode.toUpperCase()}`);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Ошибка подключения');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FDF8F0] relative flex items-center justify-center p-4">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="max-w-md w-full relative z-10 animate-fade-in">
        <div className="text-center mb-8">
          <div className="w-16 h-16 bg-[#FF9F66] rounded-3xl mx-auto mb-4"></div>
          <h1 className="text-4xl font-bold text-[#2A2A2C] mb-3">Присоединиться к квизу</h1>
          <p className="text-gray-600 font-medium">Введите код комнаты, полученный от организатора</p>
        </div>

        <div className="bg-white rounded-2xl shadow-md p-8">
          {error && (
            <div className="mb-6 p-4 bg-red-50 rounded-2xl shadow-sm animate-shake">
              <p className="text-sm font-medium text-red-900">{error}</p>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="roomCode" className="block text-sm font-bold text-[#2A2A2C] mb-2">
                Код комнаты
              </label>
              <input
                type="text"
                id="roomCode"
                value={roomCode}
                onChange={(e) => setRoomCode(e.target.value.toUpperCase())}
                className="w-full px-5 py-4 text-center text-2xl font-bold tracking-wider bg-white rounded-xl shadow-sm focus:outline-none focus:shadow-md transition-shadow duration-200 text-[#2A2A2C] placeholder-gray-400 uppercase"
                placeholder="ABC123"
                maxLength={6}
                required
              />
              <p className="mt-2 text-sm text-gray-500 font-medium">
                Код состоит из 6 символов (буквы и цифры)
              </p>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full px-6 py-4 bg-[#FF9F66] text-white rounded-xl hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 font-bold text-lg disabled:opacity-50 disabled:cursor-not-allowed shadow-md hover:shadow-lg"
            >
              {loading ? 'Подключение...' : 'Присоединиться'}
            </button>
          </form>

          <div className="mt-6 text-center">
            <button
              onClick={() => router.push('/dashboard')}
              className="text-[#2A2A2C] hover:text-[#FF9F66] transition-colors duration-200 font-medium"
            >
              ← Вернуться в личный кабинет
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
