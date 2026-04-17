'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { api } from '@/lib/api';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    
    if (api.isAuthenticated()) {
      router.replace('/dashboard');
    }
  }, [router]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0] relative px-4">
      {}
      <div className="fixed top-32 right-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>
      <div className="fixed bottom-32 left-16 w-[600px] h-[600px] bg-[#FFE5B4]/15 rounded-full blur-3xl pointer-events-none"></div>

      <div className="text-center relative z-10">
        <div className="w-20 h-20 bg-[#FF9F66] rounded-3xl mx-auto mb-6 animate-fade-in"></div>
        <h1 className="text-6xl font-bold text-[#2A2A2C] mb-4 animate-slide-in">
          QuizMaster
        </h1>
        <p className="text-xl text-gray-600 mb-12 max-w-2xl mx-auto font-medium animate-slide-in" style={{ animationDelay: '0.1s' }}>
          Создавайте увлекательные квизы и соревнуйтесь с друзьями в реальном времени
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center mb-16 animate-slide-in" style={{ animationDelay: '0.2s' }}>
          <Link
            href="/auth/login"
            className="px-8 py-4 bg-[#FF9F66] text-white rounded-xl font-bold text-lg hover:bg-[#FF8A47] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Войти
          </Link>
          <Link
            href="/auth/register"
            className="px-8 py-4 bg-[#64B5F6] text-white rounded-xl font-bold text-lg hover:bg-[#42A5F5] active:scale-98 transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Регистрация
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200" style={{ animation: 'fadeInUp 0.4s ease-out forwards', animationDelay: '0.3s', opacity: 0 }}>
            <div className="text-4xl mb-4">🎯</div>
            <h3 className="text-xl font-bold text-[#2A2A2C] mb-2">Создавайте квизы</h3>
            <p className="text-gray-600 font-medium">
              Легко создавайте квизы с различными типами вопросов
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200" style={{ animation: 'fadeInUp 0.4s ease-out forwards', animationDelay: '0.4s', opacity: 0 }}>
            <div className="text-4xl mb-4">⚡</div>
            <h3 className="text-xl font-bold text-[#2A2A2C] mb-2">В реальном времени</h3>
            <p className="text-gray-600 font-medium">
              Проводите квизы с участниками онлайн
            </p>
          </div>
          <div className="bg-white rounded-2xl p-6 shadow-md hover:shadow-xl hover:-translate-y-1 transition-all duration-200" style={{ animation: 'fadeInUp 0.4s ease-out forwards', animationDelay: '0.5s', opacity: 0 }}>
            <div className="text-4xl mb-4">🏆</div>
            <h3 className="text-xl font-bold text-[#2A2A2C] mb-2">Соревнуйтесь</h3>
            <p className="text-gray-600 font-medium">
              Смотрите результаты и лидерборд после квиза
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
