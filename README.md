# Северный Ветер

Веб-приложение для музыкальной рок-группы: сайт с афишей, новостями и медиа, заказ билетов, административная панель.

## Стек

- Backend: Python 3, FastAPI, SQLAlchemy, SQLite, JWT, bcrypt
- Frontend: HTML, CSS, JavaScript (SPA)
- Файлы: загружаются в uploads/ на сервере и раздаются через StaticFiles

## Запуск

1. Установить зависимости:
   pip install fastapi "uvicorn[standard]" sqlalchemy "pydantic[email]" bcrypt pyjwt python-multipart

2. Создать администратора:
   cd backend
   python create_admin.py

3. Запустить сервер:
   cd backend
   uvicorn app.main:app --reload --host 0.0.0.0 --port 8000

4. Открыть в браузере:
   http://localhost:8000/        — сайт
   http://localhost:8000/docs    — Swagger (документация API)

## Тестовый администратор

- Email: admin@example.com
- Пароль: admin123

## Функциональность

Публичная часть:
- Главная: о группе, участники
- Афиша: предстоящие и прошедшие концерты, заказ билетов
- Новости
- Медиа (фото, аудио, видео) со скачиванием

Админ-панель (/#/admin):
- Вход по JWT
- Управление информацией о группе и участниками
- CRUD новостей и мероприятий
- Просмотр и смена статуса заказов
- Загрузка и удаление медиа

## Схема БД

- users (id, email, password_hash, role)
- band_info (id, name, description, history, logo_url)
- members (id, name, role_in_band, bio, photo_url)
- news (id, title, content, image_url, created_at)
- events (id, title, description, date, venue, city, poster_url, ticket_price, tickets_total, tickets_sold)
- orders (id, event_id, customer_name, email, phone, quantity, total, status, created_at)
- media (id, type, title, file_url, uploaded_at)
