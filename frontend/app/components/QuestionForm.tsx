'use client';

import { useState } from 'react';
import { CreateQuestionData } from '@/lib/api';

interface QuestionFormProps {
  onSubmit: (data: CreateQuestionData) => Promise<void>;
  onCancel: () => void;
  defaultTimeLimit?: number;
}

export default function QuestionForm({ onSubmit, onCancel, defaultTimeLimit = 30 }: QuestionFormProps) {
  const [formData, setFormData] = useState<CreateQuestionData>({
    text: '',
    type: 'SINGLE_CHOICE_TEXT',
    imageUrl: '',
    options: [
      { text: '', isCorrect: false },
      { text: '', isCorrect: false },
    ],
    timeLimit: defaultTimeLimit,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAddOption = () => {
    setFormData({
      ...formData,
      options: [...formData.options, { text: '', isCorrect: false }],
    });
  };

  const handleRemoveOption = (index: number) => {
    if (formData.options.length <= 2) {
      setError('Должно быть минимум 2 варианта ответа');
      return;
    }
    const newOptions = formData.options.filter((_, i) => i !== index);
    setFormData({ ...formData, options: newOptions });
  };

  const handleOptionChange = (index: number, field: 'text' | 'isCorrect', value: string | boolean) => {
    const newOptions = [...formData.options];
    newOptions[index] = { ...newOptions[index], [field]: value };
    setFormData({ ...formData, options: newOptions });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    
    if (!formData.text.trim()) {
      setError('Введите текст вопроса');
      return;
    }

    if (formData.options.some(opt => !opt.text.trim())) {
      setError('Все варианты ответов должны быть заполнены');
      return;
    }

    if (!formData.options.some(opt => opt.isCorrect)) {
      setError('Должен быть хотя бы один правильный ответ');
      return;
    }

    if (formData.type.includes('IMAGE') && !formData.imageUrl?.trim()) {
      setError('Укажите URL изображения');
      return;
    }

    setLoading(true);
    try {
      await onSubmit(formData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Ошибка добавления вопроса');
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {error && (
        <div className="p-4 bg-red-50 border border-red-200 rounded-lg text-red-700">
          {error}
        </div>
      )}

      <div>
        <label htmlFor="text" className="block text-sm font-medium text-gray-700 mb-2">
          Текст вопроса
        </label>
        <textarea
          id="text"
          value={formData.text}
          onChange={(e) => setFormData({ ...formData, text: e.target.value })}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
          rows={3}
          placeholder="Введите текст вопроса"
          required
        />
      </div>

      <div>
        <label htmlFor="type" className="block text-sm font-medium text-gray-700 mb-2">
          Тип вопроса
        </label>
        <select
          id="type"
          value={formData.type}
          onChange={(e) => setFormData({ ...formData, type: e.target.value as any })}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
        >
          <option value="SINGLE_CHOICE_TEXT">Одиночный выбор (текст)</option>
          <option value="MULTIPLE_CHOICE_TEXT">Множественный выбор (текст)</option>
          <option value="SINGLE_CHOICE_IMAGE">Одиночный выбор (изображение)</option>
          <option value="MULTIPLE_CHOICE_IMAGE">Множественный выбор (изображение)</option>
        </select>
      </div>

      {formData.type.includes('IMAGE') && (
        <div>
          <label htmlFor="imageUrl" className="block text-sm font-medium text-gray-700 mb-2">
            URL изображения
          </label>
          <input
            type="url"
            id="imageUrl"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
            placeholder="https://example.com/image.jpg"
          />
          <p className="mt-2 text-sm text-gray-500">
            Поддерживаются форматы: JPEG, PNG, WebP
          </p>
        </div>
      )}

      <div>
        <label htmlFor="timeLimit" className="block text-sm font-medium text-gray-700 mb-2">
          Время на ответ (секунды)
        </label>
        <input
          type="number"
          id="timeLimit"
          value={formData.timeLimit}
          onChange={(e) => setFormData({ ...formData, timeLimit: parseInt(e.target.value) })}
          className="w-full px-4 py-3 border-2 border-gray-300 rounded-xl focus:border-blue-500 focus:outline-none transition"
          min="5"
          max="300"
        />
      </div>

      <div>
        <div className="flex justify-between items-center mb-3">
          <label className="block text-sm font-medium text-gray-700">
            Варианты ответов
          </label>
          <button
            type="button"
            onClick={handleAddOption}
            className="px-3 py-1 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            + Добавить вариант
          </button>
        </div>

        <div className="space-y-3">
          {formData.options.map((option, index) => (
            <div key={index} className="flex gap-3 items-start">
              <input
                type="checkbox"
                checked={option.isCorrect}
                onChange={(e) => handleOptionChange(index, 'isCorrect', e.target.checked)}
                className="mt-3 w-5 h-5 text-blue-600 rounded focus:ring-blue-500"
                title="Правильный ответ"
              />
              <input
                type="text"
                value={option.text}
                onChange={(e) => handleOptionChange(index, 'text', e.target.value)}
                className="flex-1 px-4 py-2 border-2 border-gray-300 rounded-lg focus:border-blue-500 focus:outline-none transition"
                placeholder={`Вариант ${index + 1}`}
                required
              />
              {formData.options.length > 2 && (
                <button
                  type="button"
                  onClick={() => handleRemoveOption(index)}
                  className="px-3 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition"
                >
                  ✕
                </button>
              )}
            </div>
          ))}
        </div>
        <p className="mt-2 text-sm text-gray-500">
          Отметьте галочкой правильные ответы
        </p>
      </div>

      <div className="flex gap-4 pt-4">
        <button
          type="submit"
          disabled={loading}
          className="flex-1 px-6 py-3 bg-blue-600 text-white rounded-xl hover:bg-blue-700 transition font-semibold disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? 'Добавление...' : 'Добавить вопрос'}
        </button>
        <button
          type="button"
          onClick={onCancel}
          className="px-6 py-3 bg-gray-200 text-gray-700 rounded-xl hover:bg-gray-300 transition font-semibold"
        >
          Отмена
        </button>
      </div>
    </form>
  );
}
