# Северный Ветер

Веб-приложение для музыкальной рок-группы: сайт с афишей, новостями и медиа, заказ билетов, административная панель.

## Стек

- **Backend:** Python 3, FastAPI, SQLAlchemy, SQLite, JWT, bcrypt
- **Frontend:** HTML, CSS, JavaScript (SPA на hash-роутинге)
- **Файлы:** загружаются в `uploads/` на сервере и раздаются через `StaticFiles`
- **Авторизация:** JWT, разграничение прав (роль `admin`)

## Структура проекта

```
rock-band-site/
├── backend/
│   ├── app/
│   │   ├── main.py          # точка входа FastAPI
│   │   ├── database.py      # подключение к БД
│   │   ├── models.py        # SQLAlchemy-модели
│   │   ├── schemas.py       # Pydantic-схемы
│   │   ├── security.py      # bcrypt, JWT
│   │   ├── deps.py          # get_db, get_current_admin
│   │   └── routers/         # REST-роутеры по сущностям
│   │       ├── auth.py      # POST /auth/login
│   │       ├── band.py      # /band, /members
│   │       ├── news.py      # /news
│   │       ├── events.py    # /events
│   │       ├── orders.py    # /orders
│   │       └── media.py     # /media
│   ├── uploads/media/       # загруженные файлы
│   ├── create_admin.py      # создание администратора
│   └── app.db               # база данных SQLite
├── static/
│   ├── index.html           # SPA-оболочка
│   ├── style.css            # стили
│   └── app.js               # клиентская логика
└── README.md
```

## Схема базы данных

- **users** (id, email, password_hash, role) — администраторы
- **band_info** (id, name, description, history, logo_url) — информация о группе
- **members** (id, name, role_in_band, bio, photo_url) — участники
- **news** (id, title, content, image_url, created_at) — новости
- **events** (id, title, description, date, venue, city, poster_url, ticket_price, tickets_total, tickets_sold) — концерты
- **orders** (id, event_id → events.id, customer_name, email, phone, quantity, total, status, created_at) — заказы билетов
- **media** (id, type, title, file_url, uploaded_at) — медиаматериалы (photo / audio / video)

## REST API (основные эндпоинты)

| Метод | Путь | Доступ | Назначение |
|---|---|---|---|
| POST | `/auth/login` | публично | вход администратора, возвращает JWT |
| GET / PUT | `/band` | GET — публично, PUT — admin | информация о группе |
| GET | `/members` | публично | список участников |
| POST / PUT / DELETE | `/members/{id}` | admin | управление участниками |
| GET | `/news/`, `/news/{id}` | публично | список и просмотр новостей |
| POST / PUT / DELETE | `/news/` | admin | управление новостями |
| GET | `/events/`, `/events/{id}` | публично | афиша (фильтр `?upcoming=true/false`) |
| POST / PUT / DELETE | `/events/` | admin | управление мероприятиями |
| POST | `/orders/` | публично | оформление заказа билета |
| GET | `/orders/`, PATCH `/orders/{id}/status` | admin | просмотр и смена статуса заказов |
| GET | `/media/` | публично | список медиа (фильтр `?type=photo|audio|video`) |
| POST / DELETE | `/media/` | admin | загрузка и удаление файлов |

Полная интерактивная документация — **`/docs`** (Swagger UI, генерируется FastAPI автоматически).

## Запуск

### Требования

- Python 3.10+
- pip

### Установка

```bash
cd backend
pip install fastapi "uvicorn[standard]" sqlalchemy "pydantic[email]" bcrypt pyjwt python-multipart
```

### Создание администратора

```bash
cd backend
python create_admin.py
# → Admin created: admin@example.com / admin123
```

### Запуск сервера

```bash
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

Открыть в браузере:

- Сайт: **http://localhost:8000/**
- Swagger (API): **http://localhost:8000/docs**

## Тестовый администратор

- **Email:** `admin@example.com`
- **Пароль:** `admin123`

## Функциональность

### Публичная часть
- **Главная:** информация о группе, история, состав участников
- **Афиша:** предстоящие и прошедшие концерты, карточка концерта, оформление заказа билета
- **Новости:** список и просмотр полной новости
- **Медиа:** фото / аудио / видео с фильтрацией по типу и скачиванием

### Административная панель (`/#/admin`)
- Авторизация по JWT
- Редактирование информации о группе
- CRUD участников, новостей, мероприятий
- Управление заказами (статусы: new / paid / cancelled)
- Загрузка и удаление медиафайлов