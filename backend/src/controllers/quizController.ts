import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';


export const createQuiz = async (req: AuthRequest, res: Response) => {
  try {
    const { title, category, timePerQuestion } = req.body;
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

    
    if (!title || !category || !timePerQuestion) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Все поля обязательны для заполнения',
        },
      });
    }

    if (timePerQuestion <= 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Время на вопрос должно быть положительным числом',
        },
      });
    }

    const quiz = await prisma.quiz.create({
      data: {
        title,
        category,
        timePerQuestion,
        creatorId: userId,
      },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    res.status(201).json({
      success: true,
      quiz,
    });
  } catch (error) {
    console.error('Error creating quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при создании квиза',
      },
    });
  }
};


export const getQuizzes = async (req: AuthRequest, res: Response) => {
  try {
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

    const quizzes = await prisma.quiz.findMany({
      where: {
        creatorId: userId,
      },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
        _count: {
          select: {
            questions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      quizzes,
    });
  } catch (error) {
    console.error('Error fetching quizzes:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при получении квизов',
      },
    });
  }
};


export const getAllQuizzes = async (req: AuthRequest, res: Response) => {
  try {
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

    const quizzes = await prisma.quiz.findMany({
      include: {
        creator: {
          select: {
            id: true,
            name: true,
          },
        },
        _count: {
          select: {
            questions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      quizzes,
    });
  } catch (error) {
    console.error('Error fetching all quizzes:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при получении квизов',
      },
    });
  }
};


export const getQuizById = async (req: AuthRequest, res: Response) => {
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

    const quiz = await prisma.quiz.findUnique({
      where: { id },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
        creator: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        _count: {
          select: {
            questions: true,
          },
        },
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

    res.json({
      success: true,
      quiz,
    });
  } catch (error) {
    console.error('Error fetching quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при получении квиза',
      },
    });
  }
};


export const updateQuiz = async (req: AuthRequest, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { title, category, timePerQuestion } = req.body;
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

    
    const existingQuiz = await prisma.quiz.findUnique({
      where: { id },
    });

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'QUIZ_NOT_FOUND',
          message: 'Квиз не найден',
        },
      });
    }

    
    if (existingQuiz.creatorId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этому квизу',
        },
      });
    }

    
    if (timePerQuestion !== undefined && timePerQuestion <= 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Время на вопрос должно быть положительным числом',
        },
      });
    }

    const quiz = await prisma.quiz.update({
      where: { id },
      data: {
        ...(title && { title }),
        ...(category && { category }),
        ...(timePerQuestion && { timePerQuestion }),
      },
      include: {
        questions: {
          include: {
            options: true,
          },
        },
      },
    });

    res.json({
      success: true,
      quiz,
    });
  } catch (error) {
    console.error('Error updating quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при обновлении квиза',
      },
    });
  }
};


export const deleteQuiz = async (req: AuthRequest, res: Response) => {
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

    
    const existingQuiz = await prisma.quiz.findUnique({
      where: { id },
    });

    if (!existingQuiz) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'QUIZ_NOT_FOUND',
          message: 'Квиз не найден',
        },
      });
    }

    
    if (existingQuiz.creatorId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этому квизу',
        },
      });
    }

    await prisma.quiz.delete({
      where: { id },
    });

    res.json({
      success: true,
      message: 'Квиз успешно удален',
    });
  } catch (error) {
    console.error('Error deleting quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при удалении квиза',
      },
    });
  }
};


export const startQuiz = async (req: AuthRequest, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { isPublic } = req.body;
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
      where: { id },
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

    if (quiz.questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Квиз должен содержать хотя бы один вопрос',
        },
      });
    }

    
    const { generateUniqueRoomCode } = await import('../utils/roomCode');
    const { activeRooms } = await import('../socket/handlers');
    
    const existingCodes = new Set(
      Array.from(activeRooms.keys())
    );
    const roomCode = generateUniqueRoomCode(existingCodes);

    
    const room = await prisma.room.create({
      data: {
        code: roomCode,
        quizId: id,
        status: 'WAITING',
        isPublic: isPublic || false,
        startedAt: new Date(),
      },
    });

    
    activeRooms.set(roomCode, {
      id: room.id,
      code: roomCode,
      quizId: id,
      hostId: userId,
      participants: new Map(),
      currentQuestionIndex: -1,
      status: 'waiting',
      blacklist: new Set(),
    });

    res.status(201).json({
      success: true,
      room: {
        id: room.id,
        code: roomCode,
        quizId: id,
        status: room.status,
        isPublic: room.isPublic,
      },
    });
  } catch (error) {
    console.error('Error starting quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка запуска квиза',
      },
    });
  }
};


export const getPublicRooms = async (req: AuthRequest, res: Response) => {
  try {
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

    const rooms = await prisma.room.findMany({
      where: {
        isPublic: true,
        status: 'WAITING',
      },
      include: {
        quiz: {
          include: {
            creator: {
              select: {
                id: true,
                name: true,
              },
            },
            _count: {
              select: {
                questions: true,
              },
            },
          },
        },
        _count: {
          select: {
            participations: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.json({
      success: true,
      rooms,
    });
  } catch (error) {
    console.error('Error fetching public rooms:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при получении публичных комнат',
      },
    });
  }
};


export const submitSoloQuiz = async (req: AuthRequest, res: Response) => {
  try {
    const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const { answers } = req.body; 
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
      where: { id },
      include: {
        questions: {
          include: {
            options: true,
          },
          orderBy: {
            order: 'asc',
          },
        },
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

    
    const participation = await prisma.quizParticipation.create({
      data: {
        userId,
        quizId: id,
        roomId: null,
        totalQuestions: quiz.questions.length,
        correctAnswers: 0,
        score: 0,
      },
    });

    let correctCount = 0;

    
    for (const question of quiz.questions) {
      const userAnswerIds = answers[question.id] || [];
      const correctOptionIds = question.options
        .filter((opt) => opt.isCorrect)
        .map((opt) => opt.id);

      const isCorrect =
        userAnswerIds.length === correctOptionIds.length &&
        userAnswerIds.every((id: string) => correctOptionIds.includes(id));

      if (isCorrect) {
        correctCount++;
      }

      
      for (const optionId of userAnswerIds) {
        await prisma.answer.create({
          data: {
            participationId: participation.id,
            questionId: question.id,
            optionId,
            isCorrect,
          },
        });
      }
    }

    
    await prisma.quizParticipation.update({
      where: { id: participation.id },
      data: {
        correctAnswers: correctCount,
        score: correctCount,
      },
    });

    res.status(201).json({
      success: true,
      participationId: participation.id,
      correctAnswers: correctCount,
      totalQuestions: quiz.questions.length,
    });
  } catch (error) {
    console.error('Error submitting solo quiz:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка отправки результатов',
      },
    });
  }
};


export const createRoomAsParticipant = async (req: AuthRequest, res: Response) => {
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

    
    const quiz = await prisma.quiz.findUnique({
      where: { id },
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

    if (quiz.questions.length === 0) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'Квиз должен содержать хотя бы один вопрос',
        },
      });
    }

    
    const { generateUniqueRoomCode } = await import('../utils/roomCode');
    const { activeRooms } = await import('../socket/handlers');
    
    const existingCodes = new Set(
      Array.from(activeRooms.keys())
    );
    const roomCode = generateUniqueRoomCode(existingCodes);

    
    const room = await prisma.room.create({
      data: {
        code: roomCode,
        quizId: id,
        status: 'WAITING',
        isPublic: false,
        startedAt: new Date(),
      },
    });

    
    activeRooms.set(roomCode, {
      id: room.id,
      code: roomCode,
      quizId: id,
      hostId: userId,
      participants: new Map(),
      currentQuestionIndex: -1,
      status: 'waiting',
      blacklist: new Set(),
    });

    res.status(201).json({
      success: true,
      room: {
        id: room.id,
        code: roomCode,
        quizId: id,
        status: room.status,
        isPublic: room.isPublic,
      },
    });
  } catch (error) {
    console.error('Error creating room:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка создания комнаты',
      },
    });
  }
};


export const getQuizResult = async (req: AuthRequest, res: Response) => {
  try {
    const quizId = Array.isArray(req.params.quizId) ? req.params.quizId[0] : req.params.quizId;
    const participationId = Array.isArray(req.params.participationId) 
      ? req.params.participationId[0] 
      : req.params.participationId;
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

    
    const participation = await prisma.quizParticipation.findUnique({
      where: { id: participationId },
      include: {
        quiz: {
          include: {
            questions: {
              include: {
                options: true,
              },
              orderBy: {
                order: 'asc',
              },
            },
          },
        },
        answers: {
          include: {
            question: true,
            option: true,
          },
        },
      },
    });

    if (!participation) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'Результаты не найдены',
        },
      });
    }

    
    if (participation.userId !== userId) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Нет доступа к этим результатам',
        },
      });
    }

    
    const questionResults = participation.quiz.questions.map((question) => {
      
      const userAnswerRecords = participation.answers.filter((a) => a.questionId === question.id);
      
      
      const userAnswers = userAnswerRecords.map((a) => ({
        id: a.option.id,
        text: a.option.text,
      }));

      
      const correctAnswers = question.options
        .filter((opt) => opt.isCorrect)
        .map((opt) => ({
          id: opt.id,
          text: opt.text,
        }));

      
      const userAnswerIds = userAnswers.map((a) => a.id);
      const correctAnswerIds = correctAnswers.map((a) => a.id);

      
      
      
      
      const isCorrect =
        userAnswerIds.length > 0 &&
        userAnswerIds.length === correctAnswerIds.length &&
        userAnswerIds.every((id) => correctAnswerIds.includes(id)) &&
        correctAnswerIds.every((id) => userAnswerIds.includes(id));

      return {
        questionId: question.id,
        questionText: question.text,
        questionType: question.type,
        imageUrl: question.imageUrl,
        userAnswers,
        correctAnswers,
        isCorrect,
      };
    });

    res.json({
      success: true,
      quiz: {
        id: participation.quiz.id,
        title: participation.quiz.title,
        category: participation.quiz.category,
      },
      participation: {
        id: participation.id,
        correctAnswers: participation.correctAnswers,
        totalQuestions: participation.totalQuestions,
        score: participation.score,
        joinedAt: participation.joinedAt,
      },
      questions: questionResults,
    });
  } catch (error) {
    console.error('Error fetching quiz result:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка получения результатов',
      },
    });
  }
};
