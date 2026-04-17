import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';


dotenv.config();


const dbUrl = new URL(process.env.DATABASE_URL!);
const pool = new Pool({
  host: dbUrl.hostname,
  port: parseInt(dbUrl.port),
  user: dbUrl.username,
  password: dbUrl.password,
  database: dbUrl.pathname.slice(1),
});
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 Starting database seeding...');

  
  console.log('🗑️  Cleaning existing data...');
  await prisma.answer.deleteMany();
  await prisma.quizParticipation.deleteMany();
  await prisma.room.deleteMany();
  await prisma.option.deleteMany();
  await prisma.question.deleteMany();
  await prisma.quiz.deleteMany();
  await prisma.user.deleteMany();

  
  console.log('👥 Creating users...');
  
  const hashedPassword = await bcrypt.hash('password123', 10);

  const organizer1 = await prisma.user.create({
    data: {
      name: 'Иван Организатор',
      email: 'organizer@example.com',
      password: hashedPassword,
      role: 'ORGANIZER',
    },
  });

  const organizer2 = await prisma.user.create({
    data: {
      name: 'Мария Преподаватель',
      email: 'organizer2@example.com',
      password: hashedPassword,
      role: 'ORGANIZER',
    },
  });

  const organizer3 = await prisma.user.create({
    data: {
      name: 'Петр Викторович',
      email: 'organizer3@example.com',
      password: hashedPassword,
      role: 'ORGANIZER',
    },
  });

  const participant1 = await prisma.user.create({
    data: {
      name: 'Алексей Участник',
      email: 'participant1@example.com',
      password: hashedPassword,
      role: 'PARTICIPANT',
    },
  });

  const participant2 = await prisma.user.create({
    data: {
      name: 'Елена Студентка',
      email: 'participant2@example.com',
      password: hashedPassword,
      role: 'PARTICIPANT',
    },
  });

  const participant3 = await prisma.user.create({
    data: {
      name: 'Дмитрий Игрок',
      email: 'participant3@example.com',
      password: hashedPassword,
      role: 'PARTICIPANT',
    },
  });

  const participant4 = await prisma.user.create({
    data: {
      name: 'Анна Тестировщик',
      email: 'participant4@example.com',
      password: hashedPassword,
      role: 'PARTICIPANT',
    },
  });

  const participant5 = await prisma.user.create({
    data: {
      name: 'Сергей Разработчик',
      email: 'participant5@example.com',
      password: hashedPassword,
      role: 'PARTICIPANT',
    },
  });

  console.log('✅ Users created');

  
  console.log('📝 Creating quizzes...');

  
  const quiz1 = await prisma.quiz.create({
    data: {
      title: 'Основы JavaScript',
      category: 'Программирование',
      timePerQuestion: 30,
      creatorId: organizer1.id,
    },
  });

  
  await prisma.question.create({
    data: {
      quizId: quiz1.id,
      text: 'Что выведет console.log(typeof null)?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 30,
      order: 0,
      options: {
        create: [
          { text: 'null', isCorrect: false, order: 0 },
          { text: 'object', isCorrect: true, order: 1 },
          { text: 'undefined', isCorrect: false, order: 2 },
          { text: 'number', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz1.id,
      text: 'Какие из следующих являются примитивными типами в JavaScript?',
      type: 'MULTIPLE_CHOICE_TEXT',
      timeLimit: 30,
      order: 1,
      options: {
        create: [
          { text: 'string', isCorrect: true, order: 0 },
          { text: 'number', isCorrect: true, order: 1 },
          { text: 'object', isCorrect: false, order: 2 },
          { text: 'boolean', isCorrect: true, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz1.id,
      text: 'Что такое замыкание (closure) в JavaScript?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 30,
      order: 2,
      options: {
        create: [
          { text: 'Функция внутри функции', isCorrect: false, order: 0 },
          { text: 'Функция с доступом к внешней области видимости', isCorrect: true, order: 1 },
          { text: 'Анонимная функция', isCorrect: false, order: 2 },
          { text: 'Стрелочная функция', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  
  const quiz2 = await prisma.quiz.create({
    data: {
      title: 'История России',
      category: 'История',
      timePerQuestion: 25,
      creatorId: organizer2.id,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz2.id,
      text: 'В каком году была основана Москва?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 25,
      order: 0,
      options: {
        create: [
          { text: '1147', isCorrect: true, order: 0 },
          { text: '1237', isCorrect: false, order: 1 },
          { text: '1380', isCorrect: false, order: 2 },
          { text: '1480', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz2.id,
      text: 'Кто был первым царем всея Руси?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 25,
      order: 1,
      options: {
        create: [
          { text: 'Иван III', isCorrect: false, order: 0 },
          { text: 'Иван IV Грозный', isCorrect: true, order: 1 },
          { text: 'Петр I', isCorrect: false, order: 2 },
          { text: 'Борис Годунов', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  
  const quiz3 = await prisma.quiz.create({
    data: {
      title: 'Математика для начинающих',
      category: 'Математика',
      timePerQuestion: 20,
      creatorId: organizer1.id,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz3.id,
      text: 'Чему равно 15 × 8?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 20,
      order: 0,
      options: {
        create: [
          { text: '110', isCorrect: false, order: 0 },
          { text: '120', isCorrect: true, order: 1 },
          { text: '130', isCorrect: false, order: 2 },
          { text: '140', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz3.id,
      text: 'Какие из следующих чисел являются простыми?',
      type: 'MULTIPLE_CHOICE_TEXT',
      timeLimit: 20,
      order: 1,
      options: {
        create: [
          { text: '2', isCorrect: true, order: 0 },
          { text: '4', isCorrect: false, order: 1 },
          { text: '7', isCorrect: true, order: 2 },
          { text: '9', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  
  const quiz4 = await prisma.quiz.create({
    data: {
      title: 'Столицы мира',
      category: 'География',
      timePerQuestion: 15,
      creatorId: organizer2.id,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz4.id,
      text: 'Какая столица Франции?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 15,
      order: 0,
      options: {
        create: [
          { text: 'Лондон', isCorrect: false, order: 0 },
          { text: 'Париж', isCorrect: true, order: 1 },
          { text: 'Берлин', isCorrect: false, order: 2 },
          { text: 'Рим', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz4.id,
      text: 'Какие из этих городов являются столицами?',
      type: 'MULTIPLE_CHOICE_TEXT',
      timeLimit: 15,
      order: 1,
      options: {
        create: [
          { text: 'Токио', isCorrect: true, order: 0 },
          { text: 'Нью-Йорк', isCorrect: false, order: 1 },
          { text: 'Пекин', isCorrect: true, order: 2 },
          { text: 'Сидней', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  
  const quiz5 = await prisma.quiz.create({
    data: {
      title: 'Знаменитые фильмы',
      category: 'Кино',
      timePerQuestion: 20,
      creatorId: organizer3.id,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz5.id,
      text: 'Кто режиссер фильма "Начало" (Inception)?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 20,
      order: 0,
      options: {
        create: [
          { text: 'Стивен Спилберг', isCorrect: false, order: 0 },
          { text: 'Кристофер Нолан', isCorrect: true, order: 1 },
          { text: 'Квентин Тарантино', isCorrect: false, order: 2 },
          { text: 'Мартин Скорсезе', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  
  const quiz6 = await prisma.quiz.create({
    data: {
      title: 'Физика и химия',
      category: 'Наука',
      timePerQuestion: 25,
      creatorId: organizer3.id,
    },
  });

  await prisma.question.create({
    data: {
      quizId: quiz6.id,
      text: 'Какая скорость света в вакууме?',
      type: 'SINGLE_CHOICE_TEXT',
      timeLimit: 25,
      order: 0,
      options: {
        create: [
          { text: '300 000 км/с', isCorrect: true, order: 0 },
          { text: '150 000 км/с', isCorrect: false, order: 1 },
          { text: '500 000 км/с', isCorrect: false, order: 2 },
          { text: '1 000 000 км/с', isCorrect: false, order: 3 },
        ],
      },
    },
  });

  console.log('✅ Quizzes and questions created');

  console.log('✨ Seeding completed successfully!');
  console.log(`
📊 Summary:
- Users: 8 (3 organizers, 5 participants)
- Quizzes: 6
- Questions: ~12
- Test credentials: organizer@example.com / password123
                   participant1@example.com / password123
  `);
}

main()
  .catch((e) => {
    console.error('❌ Error during seeding:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
