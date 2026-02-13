# Workout Flow

Приложение для интервальных тренировок с таймером.

## Технологический стек

### Frontend

- **React 19** - UI библиотека
- **TypeScript** - типизация
- **Vite** - быстрый сборщик
- **React Router v7** - роутинг
- **Zustand** - управление состоянием
- **TanStack Query** (React Query) - управление серверным состоянием
- **Tailwind CSS** - стилизация
- **Axios** - HTTP клиент
- **React Hook Form + Zod** - формы и валидация

### Backend

- **Node.js + Express** - серверный фреймворк
- **TypeScript** - типизация
- **Prisma** - ORM для работы с БД
- **PostgreSQL** - база данных
- **JWT** - аутентификация
- **bcrypt** - хеширование паролей
- **Zod** - валидация данных

### DevOps

- **Docker** - контейнеризация
- **Docker Compose** - оркестрация контейнеров
- **Nginx** - веб-сервер для production frontend

### Тесты

- **Vitest** - фреймворк с TypeScript поддержкой
- **Supertest** - тестирование HTTP API
- **Testcontainers** - изолированная PostgreSQL БД для E2E тестов
- **vitest-mock-extended** - продвинутый мокинг Prisma


## Структура проекта (Monorepo)

```
workout-flow/
├── packages/
│   ├── client/              # React frontend
│   ├── server/              # Express backend
│   └── shared/              # Общие типы TypeScript
├── docker-compose.yml       # Production конфигурация
├── docker-compose.dev.yml   # Development конфигурация
├── package.json             # Root workspace config
└── README.md
```

## Быстрый старт

### Предварительные требования

- **Node.js** >= 20.x
- **npm** >= 10.x
- **Docker** и **Docker Compose** (для запуска через Docker)
- **PostgreSQL** >= 16 (для запуска без Docker)

### 1. Клонирование и установка зависимостей

```bash
# Установка всех зависимостей
npm install
```

### 2. Настройка окружения

Создайте `.env` файлы на основе примеров:

```bash
# Root .env
cp .env.example .env

# Server .env
cp packages/server/.env.example packages/server/.env

# Client .env
cp packages/client/.env.example packages/client/.env
```

Отредактируйте `.env` файлы под ваши нужды.

### 3. Запуск через Docker (рекомендуется)

#### Development режим

```bash
# Запуск всех сервисов в development режиме
npm run docker:dev:build

# Или без пересборки (если образы уже собраны)
npm run docker:dev

# Остановка всех сервисов
npm run docker:down

# Остановка с удалением volumes (очистка БД)
npm run docker:down:volumes
```

После запуска:

- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:4000
- **PostgreSQL**: localhost:5432

#### Production режим

```bash
# Запуск в production режиме
docker-compose up --build

# В фоновом режиме
docker-compose up -d --build
```

После запуска:

- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:4000

### 4. Запуск без Docker (локальная разработка)

#### Настройка базы данных

Убедитесь, что PostgreSQL запущен локально:

```bash
# Создайте базу данных
createdb workout_flow_dev

# Или через psql
psql -U postgres -c "CREATE DATABASE workout_flow_dev;"
```

#### Запуск Backend

```bash
cd packages/server

# Генерация Prisma Client
npm run prisma:generate

# Применение миграций
npm run prisma:migrate:dev

# Заполнение БД тестовыми данными (опционально)
npm run prisma:seed

# Запуск dev сервера
npm run dev
```

Backend будет доступен на http://localhost:4000

#### Запуск Frontend

```bash
cd packages/client

# Запуск dev сервера
npm run dev
```

Frontend будет доступен на http://localhost:5173

#### Запуск Frontend и Backend одновременно

Из корневой директории:

```bash
npm run dev
```

## Доступные команды

### Root уровень

```bash
# Установка всех зависимостей
npm install

# Запуск frontend и backend одновременно
npm run dev

# Сборка всех пакетов
npm run build

# Docker команды
npm run docker:dev          # Запуск dev окружения
npm run docker:dev:build    # Запуск dev с пересборкой
npm run docker:down         # Остановка контейнеров
npm run docker:down:volumes # Остановка + удаление данных

# Prisma команды (работа с БД)
npm run prisma:studio       # Открыть Prisma Studio
npm run prisma:migrate      # Создать новую миграцию
```

### Backend (packages/server)

```bash
npm run dev                   # Запуск dev сервера
npm run build                 # Сборка для production
npm run start                 # Запуск production сервера
npm run prisma:generate       # Генерация Prisma Client
npm run prisma:migrate:dev    # Создать и применить миграцию
npm run prisma:migrate:deploy # Применить миграции (prod)
npm run prisma:studio         # Открыть Prisma Studio UI
npm run prisma:seed           # Заполнить БД тестовыми данными
```

### Frontend (packages/client)

```bash
npm run dev              # Запуск dev сервера (Vite)
npm run build            # Сборка для production
npm run preview          # Предварительный просмотр prod сборки
npm run lint             # Проверка кода
```

### Тестирование

#### Root уровень

```bash
npm test                 # Запуск всех тестов во всех пакетах
```

#### Backend (packages/server)

```bash
npm test                 # Запуск всех тестов
npm run test:unit        # Unit и integration тесты
npm run test:e2e         # E2E тесты с Testcontainers
npm run test:watch       # Watch режим для unit тестов
npm run test:watch:e2e   # Watch режим для E2E тестов
npm run test:coverage    # Coverage отчет
```

## API Endpoints

### Health Check

```
GET /health
```

Проверка состояния сервера и БД.

**Ответ:**

```json
{
  "success": true,
  "message": "Server is healthy",
  "data": {
    "status": "healthy",
    "timestamp": "2024-01-15T12:00:00.000Z",
    "database": "connected"
  }
}
```

### Аутентификация

#### Регистрация

```
POST /api/auth/register
```

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123",
  "name": "John Doe"
}
```

**Ответ:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt-token"
  },
  "message": "User registered successfully"
}
```

#### Вход

```
POST /api/auth/login
```

**Body:**

```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Ответ:**

```json
{
  "success": true,
  "data": {
    "user": {
      "id": "uuid",
      "email": "user@example.com",
      "name": "John Doe"
    },
    "token": "jwt-token"
  },
  "message": "Login successful"
}
```

## База данных

### Схема

Проект использует Prisma ORM. Схема находится в `packages/server/prisma/schema.prisma`.

**Основные модели:**

- **User** - пользователи
  - id (UUID)
  - email (уникальный)
  - password (хешированный)
  - name
  - createdAt, updatedAt

- **UserSettings** - настройки пользователя
  - id (UUID)
  - userId (связь с User)
  - theme (light/dark/system)
  - language
  - notifications
  - createdAt, updatedAt

### Работа с миграциями

```bash
# Создать новую миграцию
npm run prisma:migrate --workspace=server

# Применить миграции
npm run prisma:migrate:dev --workspace=server

# Сгенерировать Prisma Client после изменения схемы
npm run prisma:generate --workspace=server

# Открыть Prisma Studio для просмотра данных
npm run prisma:studio
```

### Тестовые данные

После применения миграций можно заполнить БД тестовыми данными:

```bash
npm run prisma:seed --workspace=server
```

**Тестовый пользователь:**

- Email: `demo@example.com`
- Password: `demo123`

## Разработка

### Добавление новых зависимостей

```bash
# Для frontend
npm install <package> --workspace=client

# Для backend
npm install <package> --workspace=server

# Для shared
npm install <package> --workspace=shared
```

### Структура модулей Backend

Каждый модуль должен содержать:

```
modules/[module-name]/
├── [module].controller.ts  # Обработчики запросов
├── [module].service.ts     # Бизнес-логика
├── [module].routes.ts      # Определение роутов
└── [module].types.ts       # Типы и схемы валидации
```

### Структура компонентов Frontend

```
src/
├── app/              # Корневые компоненты приложения
├── pages/            # Страницы (компоненты для роутов)
├── shared/
│   ├── components/   # Переиспользуемые компоненты
│   └── api/          # API клиенты и запросы
└── styles/           # Глобальные стили
```

### Типы тестов
1. **Unit тесты** (`*.test.ts`) - изолированная бизнес-логика с моками
2. **Integration тесты** (`*.test.ts`) - контроллеры + роуты с Supertest
3. **E2E тесты** (`*.e2e.test.ts`) - полный стек с реальной БД

## Переменные окружения

### Backend (.env)

```env
# Database
DATABASE_URL=postgresql://user:password@localhost:5432/dbname

# Server
NODE_ENV=development|production
PORT=4000

# JWT
JWT_SECRET=your-secret-key
JWT_EXPIRES_IN=7d
```

### Frontend (.env)

```env
# API URL
VITE_API_URL=http://localhost:4000
```

## Production deployment

### Сборка для production

```bash
# Сборка всех пакетов
npm run build

# Или через Docker
docker-compose -f docker-compose.yml up --build
```

## Troubleshooting

### Docker проблемы

```bash
# Пересоздать все контейнеры
docker-compose down -v && docker-compose up --build

# Очистить Docker кеш
docker system prune -a

# Посмотреть логи
docker-compose logs -f [service-name]
```

### Prisma проблемы

```bash
# Пересоздать базу данных
npm run prisma:migrate:dev --workspace=server -- --name init

# Сбросить базу данных (осторожно!)
npx prisma migrate reset --workspace=server
```

### Hot reload не работает

В Windows может потребоваться включить polling в `vite.config.ts`:

```typescript
server: {
  watch: {
    usePolling: true;
  }
}
```
