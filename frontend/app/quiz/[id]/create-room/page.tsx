'use client';

import { useEffect, useState } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { api } from '@/lib/api';

export default function CreateRoomPage() {
  const router = useRouter();
  const params = useParams();
  const quizId = params.id as string;

  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const createRoom = async () => {
      try {
        
        const room = await api.createRoomAsParticipant(quizId);
        
        router.replace(`/room/${room.code}`);
      } catch (error) {
        setError(error instanceof Error ? error.message : 'Ошибка создания комнаты');
      }
    };

    createRoom();
  }, [quizId, router]);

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

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#FDF8F0]">
      <div className="text-center">
        <div className="w-12 h-12 border-3 border-gray-200 border-t-[#FF9F66] rounded-full animate-spin mx-auto mb-4"></div>
        <p className="text-[#2A2A2C] text-sm font-medium">Создание комнаты</p>
      </div>
    </div>
  );
}
