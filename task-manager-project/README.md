# Система управления задачами — Task Manager API

REST API для управления проектами и задачами, исполнителями и статусами. Проект реализован на Node.js, JavaScript (ES Modules), Express.js, PostgreSQL и Prisma ORM. Версия: 1.0.0. Автор: студент (укажите ФИО перед сдачей).

## Требования

- Node.js 20 или новее и npm
- PostgreSQL 14 или новее
- Git; для публикации исходного кода — аккаунт GitHub

## Установка и запуск

1. Склонируйте репозиторий и установите зависимости:

   ```bash
   git clone <ссылка-на-репозиторий>
   cd <каталог-проекта>
   npm install
   ```

2. Создайте базу `task_manager` в PostgreSQL (например, `createdb -U postgres task_manager`). Скопируйте `.env.example` в `.env` и укажите параметры своей БД и длинный случайный `JWT_SECRET`. Формат URL: `postgresql://USER:PASSWORD@HOST:5432/task_manager?schema=public`. Файл `.env` исключен из Git.
3. Сгенерируйте Prisma Client и примените миграцию:

   ```bash
   npm run db:generate
   npx prisma migrate deploy
   ```

   Для создания новой миграции в процессе разработки используйте `npm run db:migrate -- --name название`.
4. Создайте администратора для демонстрации:

   ```bash
   npm run db:seed
   ```

   Seed создаёт `admin@example.com` с паролем `Admin12345!`. Смените пароль после демонстрации; не используйте этот пароль в реальном развёртывании. Новая регистрация через API создаёт только роль `user`.
5. Запустите сервер командой `npm run dev` (разработка) или `npm start`. По умолчанию API доступен на `http://localhost:3000`; проверка работоспособности: `GET /health`.

## Структура базы данных

Диаграмма построена по `prisma/schema.prisma`. `users` хранит учетные записи и Argon2id-хеши паролей; `projects` — проекты с владельцем; `tasks` — задачи с проектом и необязательным исполнителем. Удаление пользователя удаляет его проекты, проект удаляет задачи, а удаление исполнителя оставляет задачу и очищает `assignee_id`.

![ER-диаграмма базы данных](docs/erd.svg)

Enums: `Role` (`user`, `admin`), `ProjectStatus` (`active`, `completed`, `archived`), `TaskStatus` (`todo`, `in_progress`, `done`), `TaskPriority` (`low`, `medium`, `high`). Первичные ключи — UUID. Миграция структуры находится в `prisma/migrations/`.

## Аутентификация и права

Зарегистрируйтесь через `/api/auth/register`, затем войдите через `/api/auth/login`. Передавайте полученный токен в заголовке `Authorization: Bearer <token>`. Публичны только регистрация, вход и health check; все проекты и задачи требуют входа. Пользователь читает и изменяет только собственные проекты и их задачи. Администратор имеет доступ ко всем проектам и задачам. Владельца проекта сервер всегда берет из `req.user.id`; клиент не может задавать `ownerId` или роль при регистрации.

## API

Все ответы (кроме ответа `204`) имеют JSON-формат. Успешные данные возвращаются в поле `data`. Для объектов с паролями `passwordHash` никогда не возвращается. Пути `/api/projects` и `/api/tasks` требуют JWT.

| Метод и URL | Назначение | Успех | Ошибки |
|---|---|---:|---|
| `GET /health` | Проверка сервера | 200 | — |
| `POST /api/auth/register` | Регистрация пользователя | 201 | 400 неверные поля; 409 email занят |
| `POST /api/auth/login` | Вход, JWT на 2 часа | 200 | 400 неверный формат; 401 неверные учетные данные |
| `GET /api/admin/users` | Список пользователей (только admin; без хешей паролей) | 200 | 401; 403 |
| `GET /api/projects` | Список своих проектов (admin — всех), с задачами и исполнителями | 200 | 401 |
| `POST /api/projects` | Создать проект | 201 | 400; 401 |
| `GET /api/projects/:id` | Проект с задачами | 200 | 401; 403 чужой проект; 404 |
| `PATCH /api/projects/:id` | Частично изменить проект | 200 | 400; 401; 403; 404 |
| `DELETE /api/projects/:id` | Удалить проект и его задачи | 204 | 401; 403; 404 |
| `GET /api/tasks?projectId=:id` | Список задач; фильтр по проекту необязателен | 200 | 401; 403 |
| `POST /api/tasks` | Создать задачу в доступном проекте | 201 | 400; 401; 403; 404 |
| `GET /api/tasks/:id` | Задача, проект и исполнитель | 200 | 401; 403; 404 |
| `PATCH /api/tasks/:id` | Частично изменить задачу | 200 | 400; 401; 403; 404 |
| `DELETE /api/tasks/:id` | Удалить задачу | 204 | 401; 403; 404 |

Общие статусы: `400` — ошибка валидации, `401` — отсутствующий/недействительный JWT или неверная пара email/пароль, `403` — недостаточно прав, `404` — объект/маршрут не найден, `409` — конфликт уникальности, `500` — внутренняя ошибка. Email и пароль при ошибке входа дают одно внешнее сообщение.

### Примеры запросов

Регистрация:

```http
POST /api/auth/register
Content-Type: application/json
```

```json
{"name":"Анна Иванова","email":"anna@example.com","password":"StrongPass123"}
```

```json
{"data":{"id":"uuid","name":"Анна Иванова","email":"anna@example.com","role":"user","createdAt":"2026-12-04T10:00:00.000Z"}}
```

Вход:

```json
{"email":"anna@example.com","password":"StrongPass123"}
```

В ответе `200`: `{"data":{"user":{"id":"uuid","name":"Анна Иванова","email":"anna@example.com","role":"user","createdAt":"..."},"accessToken":"<jwt>"}}`.

Создание проекта с токеном:

```http
POST /api/projects
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{"name":"Учебный проект","description":"Планирование задач","status":"active"}
```

Создание задачи:

```http
POST /api/tasks
Authorization: Bearer <token>
Content-Type: application/json
```

```json
{"title":"Подготовить макет","description":"Главный экран","projectId":"<uuid-проекта>","assigneeId":"<uuid-пользователя>","priority":"high","status":"todo","dueDate":"2026-12-20T12:00:00.000Z"}
```

Частичное изменение: `PATCH /api/tasks/<uuid>` с телом `{"status":"in_progress"}`. Удаление: `DELETE /api/tasks/<uuid>` (ответ без тела, `204`). Поля статуса и приоритета проверяются по enum; при создании проекта клиент не передаёт владельца — он назначается из JWT.

## Проверка API

API можно проверить curl, Postman или Insomnia. Для CRUD-сценария: зарегистрировать пользователя → войти и сохранить `accessToken` → отправить `POST /api/projects` → получить список `GET /api/projects` и созданный объект `GET /api/projects/:id` → изменить его через `PATCH` → удалить через `DELETE`. Далее создать задачу с `projectId`, проверить `GET /api/tasks?projectId=...` и выполнить изменение статуса и удаление.

Проверка ролей: запрос к `GET /api/projects` без заголовка должен вернуть `401`; пользователь `user` может работать только со своими проектами, попытка доступа к чужому вернет `403`; вошедший seed-администратор `admin@example.com` видит все проекты и может получить `GET /api/admin/users`; обычный пользователь при обращении к этому маршруту получает `403`. Неверный пароль и несуществующий email возвращают одинаковое сообщение `Неверный email или пароль`. Запросы `GET /api/projects` включают задачи и назначенных исполнителей через Prisma `include`.

Пример curl:

```bash
curl -X POST http://localhost:3000/api/auth/login -H "Content-Type: application/json" -d '{"email":"admin@example.com","password":"Admin12345!"}'
curl http://localhost:3000/api/projects -H "Authorization: Bearer <token>"
```

## Репозиторий и безопасность

Перед сдачей замените указание автора в этом файле и добавьте ссылку на публичный GitHub-репозиторий. Опубликуйте исходники командами `git init`, `git add .`, `git commit -m "Initial task manager API"`, затем создайте GitHub repository и отправьте ветку `main`. Проверьте, что `.env` не добавлен в коммит: в репозитории хранится только `.env.example`. Не публикуйте пароль БД или производственный JWT-секрет.


