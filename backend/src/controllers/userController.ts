import { Response } from 'express';
import { AuthRequest } from '../middleware/auth';
import { prisma } from '../lib/prisma';
import bcrypt from 'bcrypt';


export const getUserHistory = async (req: AuthRequest, res: Response) => {
  try {
    const userId = req.user?.userId;
    const userRole = req.user?.role;

    if (!userId) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Требуется авторизация',
        },
      });
    }

    if (userRole === 'ORGANIZER') {
      
      const quizzes = await prisma.quiz.findMany({
        where: {
          creatorId: userId,
        },
        include: {
          _count: {
            select: {
              questions: true,
              participations: true,
            },
          },
          rooms: {
            where: {
              status: 'COMPLETED',
            },
            include: {
              participations: {
                include: {
                  user: {
                    select: {
                      id: true,
                      name: true,
                    },
                  },
                },
              },
            },
            orderBy: {
              createdAt: 'desc',
            },
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
      });

      return res.json({
        success: true,
        history: quizzes,
      });
    } else {
      
      const participations = await prisma.quizParticipation.findMany({
        where: {
          userId,
          isRemoved: false,
        },
        include: {
          quiz: {
            select: {
              id: true,
              title: true,
              category: true,
              creator: {
                select: {
                  name: true,
                },
              },
            },
          },
          room: {
            select: {
              id: true,
              code: true,
              status: true,
              createdAt: true,
              endedAt: true,
            },
          },
        },
        orderBy: {
          joinedAt: 'desc',
        },
      });

      return res.json({
        success: true,
        history: participations,
      });
    }
  } catch (error) {
    console.error('Error fetching user history:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при получении истории',
      },
    });
  }
};



export const updateUserProfile = async (req: AuthRequest, res: Response) => {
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

    const { name, email, currentPassword, newPassword } = req.body;

    
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'USER_NOT_FOUND',
          message: 'Пользователь не найден',
        },
      });
    }

    
    if (email && email !== user.email) {
      const existingUser = await prisma.user.findUnique({
        where: { email },
      });

      if (existingUser) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'EMAIL_TAKEN',
            message: 'Этот email уже используется',
          },
        });
      }
    }

    
    const updateData: any = {};

    if (name && name !== user.name) {
      updateData.name = name;
    }

    if (email && email !== user.email) {
      updateData.email = email;
    }

    
    if (newPassword) {
      
      if (!currentPassword) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'CURRENT_PASSWORD_REQUIRED',
            message: 'Для изменения пароля необходимо указать текущий пароль',
          },
        });
      }

      const isPasswordValid = await bcrypt.compare(currentPassword, user.password);
      if (!isPasswordValid) {
        return res.status(400).json({
          success: false,
          error: {
            code: 'INVALID_PASSWORD',
            message: 'Неверный текущий пароль',
          },
        });
      }

      
      const hashedPassword = await bcrypt.hash(newPassword, 10);
      updateData.password = hashedPassword;
    }

    
    if (Object.keys(updateData).length === 0) {
      return res.json({
        success: true,
        message: 'Нет изменений для сохранения',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      });
    }

    
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    res.json({
      success: true,
      message: 'Профиль успешно обновлен',
      user: {
        id: updatedUser.id,
        name: updatedUser.name,
        email: updatedUser.email,
        role: updatedUser.role,
      },
    });
  } catch (error) {
    console.error('Error updating user profile:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'Ошибка при обновлении профиля',
      },
    });
  }
};
