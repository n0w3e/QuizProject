import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';


export const addQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const quizId = Array.isArray(req.params.quizId) ? req.params.quizId[0] : req.params.quizId;
    const { text, type, imageUrl, options, timeLimit } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    
    const quiz = await prisma.quiz.findUnique({
      where: { id: quizId },
      include: {
        questions: true,
      },
    });

    if (!quiz) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'QUIZ_NOT_FOUND',
          message: 'Квиз не найден',
        },
      });
    }

    if (quiz.creatorId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этому квизу',
        },
      });
    }

    
    if (quiz.questions.length >= 25) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'QUESTION_LIMIT_EXCEEDED',
          message: 'Достигнут максимум вопросов (25)',
        },
      });
    }

    
    if (!text || !type || !options || !Array.isArray(options)) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Все поля обязательны для заполнения',
        },
      });
    }

    
    const hasCorrectAnswer = options.some((opt: any) => opt.isCorrect === true);
    if (!hasCorrectAnswer) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Должен быть хотя бы один правильный ответ',
        },
      });
    }

    
    if (imageUrl) {
      const validFormats = ['.jpg', '.jpeg', '.png', '.webp'];
      const hasValidFormat = validFormats.some(format => 
        imageUrl.toLowerCase().endsWith(format)
      );
      
      if (!hasValidFormat) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Поддерживаются только форматы: JPEG, PNG, WebP',
          },
        });
      }
    }

    
    const question = await prisma.question.create({
      data: {
        quizId,
        text,
        type,
        imageUrl,
        timeLimit: timeLimit || quiz.timePerQuestion,
        order: quiz.questions.length,
        options: {
          create: options.map((opt: any, index: number) => ({
            text: opt.text,
            isCorrect: opt.isCorrect || false,
            order: index,
          })),
        },
      },
      include: {
        options: true,
      },
    });

    res.status(201).json({
      success: true,
      question,
    });
  } catch (error) {
    console.error('Error adding question:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при добавлении вопроса',
      },
    });
  }
};


export const updateQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { text, options, timeLimit } = req.body;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    
    const existingQuestion = await prisma.question.findUnique({
      where: { id },
      include: {
        quiz: true,
        options: true,
      },
    });

    if (!existingQuestion) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Вопрос не найден',
        },
      });
    }

    if (existingQuestion.quiz.creatorId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этому вопросу',
        },
      });
    }

    
    if (options && Array.isArray(options)) {
      const hasCorrectAnswer = options.some((opt: any) => opt.isCorrect === true);
      if (!hasCorrectAnswer) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Должен быть хотя бы один правильный ответ',
          },
        });
      }
    }

    
    const updateData: any = {};
    if (text) updateData.text = text;
    if (timeLimit) updateData.timeLimit = timeLimit;

    
    if (options && Array.isArray(options)) {
      await prisma.option.deleteMany({
        where: { questionId: id },
      });
    }

    const question = await prisma.question.update({
      where: { id },
      data: {
        ...updateData,
        ...(options && {
          options: {
            create: options.map((opt: any, index: number) => ({
              text: opt.text,
              isCorrect: opt.isCorrect || false,
              order: index,
            })),
          },
        }),
      },
      include: {
        options: true,
      },
    });

    res.json({
      success: true,
      question,
    });
  } catch (error) {
    console.error('Error updating question:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при обновлении вопроса',
      },
    });
  }
};


export const deleteQuestion = async (req: AuthRequest, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const userId = req.user?.userId;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    
    const existingQuestion = await prisma.question.findUnique({
      where: { id },
      include: {
        quiz: true,
      },
    });

    if (!existingQuestion) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Вопрос не найден',
        },
      });
    }

    if (existingQuestion.quiz.creatorId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этому вопросу',
        },
      });
    }

    
    await prisma.question.delete({
      where: { id },
    });

    
    const remainingQuestions = await prisma.question.findMany({
      where: { quizId: existingQuestion.quizId },
      orderBy: { order: 'asc' },
    });

    for (let i = 0; i < remainingQuestions.length; i++) {
      await prisma.question.update({
        where: { id: remainingQuestions[i].id },
        data: { order: i },
      });
    }

    res.json({
      success: true,
      message: 'Вопрос успешно удален',
    });
  } catch (error) {
    console.error('Error deleting question:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при удалении вопроса',
      },
    });
  }
};
