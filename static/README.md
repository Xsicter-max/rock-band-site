# Rock Band Site — веб-приложение для музыкальной рок-группы

Учебный проект: полноценное клиент-серверное веб-приложение для представления рок-группы, публикации новостей, афиши концертов и медиаматериалов, с административной панелью и заказом билетов.

## Технологический стек

- **Backend:** Python 3, FastAPI, SQLAlchemy, SQLite, JWT (PyJWT), bcrypt
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla JS, SPA на hash-роутинге)
- **Файлы:** загружаются на сервер и раздаются через `StaticFiles` (`/uploads`)
- **Авторизация:** JWT, разграничение прав (роль `admin`)

## Структура проекта

rock-band-site/
├── backend/
│ ├── app/
│ │ ├── main.py # точка входа FastAPI
│ │ ├── database.py # подключение к БД
│ │ ├── models.py # SQLAlchemy-модели
│ │ ├── schemas.py # Pydantic-схемы
│ │ ├── security.py # bcrypt, JWT
│ │ ├── deps.py # get_db, get_current_admin
│ │ └── routers/ # REST-роутеры (auth, band, news, events, orders, media)
│ ├── uploads/media/ # загруженные файлы
│ ├── create_admin.py # создание администратора
│ └── app.db # база данных SQLite
├── static/
│ ├── index.html
│ ├── style.css
│ └── app.js
└── README.md


## Схема базы данных

- **users** (id, email, password_hash, role)
- **band_info** (id, name, description, history, logo_url)
- **members** (id, name, role_in_band, bio, photo_url)
- **news** (id, title, content, image_url, created_at)
- **events** (id, title, description, date, venue, city, poster_url, ticket_price, tickets_total, tickets_sold)
- **orders** (id, event_id → events.id, customer_name, email, phone, quantity, total, status, created_at)
- **media** (id, type, title, file_url, uploaded_at)

## REST API (основные эндпоинты)

| Метод | Путь | Доступ | Назначение |
|---|---|---|---|
| POST | `/auth/login` | публично | вход администратора, JWT |
| GET / PUT | `/band` | GET — публично, PUT — admin | информация о группе |
| GET | `/members` | публично | список участников |
| POST / PUT / DELETE | `/members/{id}` | admin | управление участниками |
| GET | `/news/`, `/news/{id}` | публично | новости |
| POST / PUT / DELETE | `/news/` | admin | управление новостями |
| GET | `/events/`, `/events/{id}` | публично | афиша (фильтр `?upcoming=true/false`) |
| POST / PUT / DELETE | `/events/` | admin | управление мероприятиями |
| POST | `/orders/` | публично | оформление заказа билета |
| GET | `/orders/`, PATCH `/orders/{id}/status` | admin | просмотр и смена статуса заказов |
| GET | `/media/` | публично | список медиа (фильтр `?type=photo|audio|video`) |
| POST / DELETE | `/media/` | admin | загрузка и удаление файлов |

Полная интерактивная документация — **`/docs`** (Swagger UI).

## Запуск

### Требования
- Python 3.10+
- pip

### Установка
```bash
cd backend
pip install fastapi "uvicorn[standard]" sqlalchemy "pydantic[email]" bcrypt pyjwt python-multipart