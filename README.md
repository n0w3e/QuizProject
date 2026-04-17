# Квиз-платформа

Веб-приложение для проведения квизов в реальном времени.

## Стек

**Frontend:**
- Next.js 14+ (App Router)
- React 18+
- TypeScript
- Tailwind CSS
- Socket.IO Client

**Backend:**
- Node.js + Express
- TypeScript
- Socket.IO
- Prisma ORM
- PostgreSQL
- JWT Authentication

## Установка и запуск

### Предварительные требования

- Node.js 18+
- PostgreSQL

### 1. Запуск миграций

```
cd backend
npm run prisma:migrate
npm run prisma:generate
```

### 2. Запуск приложения

**Backend (в одном терминале):**
```
cd backend
npm run dev
```

**Frontend (в другом терминале):**
```
cd frontend
npm run dev
```

Приложение: http://localhost:3000
API: http://localhost:3001


## Документация

Макеты:
- [Макет 1](https://monsterone.com/ui-elements/quizy-world-quiz-test-mobile-app-figma-ui-template-o262101/)
- [Макет 2](https://monsterone.com/ui-elements/mazenia-trivia-quiz-mobile-app-o415406/)
- [Макет 3](https://partystore.games/category/free)
