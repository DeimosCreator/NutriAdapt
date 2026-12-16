<div align="center">

# NutriAdapt

**Кроссплатформенный сервис персонализации питания и учёта КБЖУ на основе медицинских анализов крови и ИИ**

[![.NET 10](https://img.shields.io/badge/.NET-10.0-512BD4?style=for-the-badge&logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![C#](https://img.shields.io/badge/C%23-14-239120?style=for-the-badge&logo=csharp&logoColor=white)](https://learn.microsoft.com/dotnet/csharp/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-17-4169E1?style=for-the-badge&logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![Redis](https://img.shields.io/badge/Redis-7-DC382D?style=for-the-badge&logo=redis&logoColor=white)](https://redis.io/)
[![RabbitMQ](https://img.shields.io/badge/RabbitMQ-3-FF6600?style=for-the-badge&logo=rabbitmq&logoColor=white)](https://www.rabbitmq.com/)
[![Keycloak](https://img.shields.io/badge/Keycloak-OIDC-4D4D4D?style=for-the-badge&logo=keycloak&logoColor=white)](https://www.keycloak.org/)
[![Docker](https://img.shields.io/badge/Docker-Compose-2496ED?style=for-the-badge&logo=docker&logoColor=white)](https://www.docker.com/)
[![React Native](https://img.shields.io/badge/React_Native-Expo-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://expo.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)

</div>

---

## О проекте

**NutriAdapt** — это мобильный сервис, объединяющий автоматизированный трекер питания и алгоритмическую адаптацию рациона на основе лабораторных анализов крови.

В отличие от классических счётчиков калорий, система:
* **устраняет рутину ручного ввода** — блюда добавляются по **фотографии** тарелки или **голосовому описанию**;
* **оцифровывает медицинские бланки** и хранит историю всех биомаркеров в PostgreSQL (`jsonb`);
* **чётко разграничивает роли ИИ и алгоритмов** — нейросети занимаются только извлечением неструктурированных данных (OCR, Vision, Speech-to-Text), а все медицинские пороги и пересчёты норм выполняются детерминированной C#-матрицей правил.

---

## Текущий статус и функционал

### Backend (Микросервисы)
- [x] **Единый API Gateway (YARP)** с агрегацией OpenAPI-документации в общий Swagger UI
- [x] **Аутентификация и авторизация** — регистрация и вход пользователей через **Keycloak**
- [x] **Изолированный AI-шлюз** на базе `Microsoft.Extensions.AI` со строгим выводом по JSON Schema:
  - распознавание блюд и КБЖУ по тексту;
  - распознавание блюд по фото;
  - транскрибация голоса;
  - парсинг PDF-бланков
- [x] **Учёт питания**:
  - распознавание еды по фото и голосу с сохранением в PostgreSQL;
  - расчёт суточного КБЖУ с кэшированием в Redis и автоматической инвалидацией кэша
- [x] **Обработка анализов (`LabService`)**:
  - асинхронная загрузка PDF/фото бланков в S3-хранилище и постановка задачи в RabbitMQ;
  - поллинг статуса задачи через Redis;
  - детерминированная оценка 5 групп биомаркеров (феррокинетика, углеводный обмен, липидный профиль, белковый статус, витамин D);
  - получение распарсенного отчёта и рекомендаций 
- [ ] Профиль антропометрии пользователя и базовый расчёт BMR/TDEE
- [ ] Сводная история и динамика анализов
- [ ] Интеграция платёжного шлюза ЮKassa (модель подписки)

### Frontend (Мобильное приложение)
- [x] Базовая навигация и экранная структура (Expo Router, UI-кит)
- [x] Интеграция с Keycloak
- [x] Ввод еды через камеру и микрофон
- [x] Загрузка PDF/фото медицинских бланков и отображение расшифровки
- [ ] Дневник питания, суточные графики КБЖУ и синхронизация с API
- [ ] Подготовка сборки и публикация в RuStore

---

## Архитектура системы

Проект построен на микросервисной архитектуре с паттерном **Vertical Slice Architecture** и **CQRS (MediatR)**.

```mermaid
flowchart TD
    Mobile["📱 Mobile App<br/>(React Native + Expo)"] -->|HTTP / JWT| Gateway["🌐 Gateway<br/>(YARP + Swagger)"]

    Gateway --> User["👤 UserService"]
    Gateway --> Nutrition["🥗 NutritionService"]
    Gateway --> Lab["🧪 LabService"]

    User --> Keycloak[("🔐 Keycloak<br/>(OIDC / Users)")]

    Nutrition --> DB1[("🗄️ PostgreSQL + Redis<br/>+ RustFS (S3)")]
    Lab --> DB2[("🗄️ PostgreSQL (jsonb) + Redis<br/>+ RustFS (S3)")]

    Nutrition <-->|RabbitMQ<br/>MassTransit RPC| AI["🤖 AIService"]
    Lab <-->|RabbitMQ<br/>MassTransit RPC| AI

    AI --> OpenRouter["☁️ OpenRouter<br/>(LLM / Vision / Whisper)"]
```

### Сервисы и общие модули

| Модуль | Назначение |
| :--- | :--- |
| `Gateway` | Reverse Proxy на базе YARP, единая точка входа и объединённый Swagger UI |
| `UserService` | Регистрация и выдача JWT-токенов через Keycloak Admin API / OIDC |
| `NutritionService` | Учёт приёмов пищи, распознавание блюд (фото/голос), кэширование дневного КБЖУ |
| `LabService` | Асинхронный приём и обработка бланков анализов, матрица правил биомаркеров |
| `AIService` | Изолированный воркер для общения с LLM, Vision и Speech-to-Text провайдерами |
| `NutriAtapt.Contracts` | Общие контракты сообщений RabbitMQ, константы, enum и DTO |
| `NutriAtapt.Storage` | Общая инфраструктурная библиотека для работы с S3-хранилищем (`AWSSDK.S3`) |

---

## Технологический стек

### Backend & AI
* **Платформа:** .NET 10, ASP.NET Core, C# 14
* **Архитектура:** Microservices, Vertical Slice Architecture, MediatR
* **Базы данных и кэш:** PostgreSQL 17 (EF Core 10, `jsonb`), Redis 7
* **Брокер сообщений:** RabbitMQ 3 + MassTransit
* **Объектное хранилище:** RustFS (S3-совместимое хранилище, клиент `AWSSDK.S3`)
* **Безопасность:** Keycloak (JWT Bearer, OAuth2 / OIDC)
* **AI и документы:** `Microsoft.Extensions.AI`, OpenRouter API, `UglyToad.PdfPig`
* **Инфраструктура:** Docker, Docker Compose, YARP, `MMLib.OpenApiForYarp`

### Frontend (Mobile)
* **Фреймворк:** React Native + Expo, TypeScript
* **Навигация и UI:** Expo Router, React Native Paper / NativeWind
* **Состояние и сеть:** TanStack Query (React Query), Zustand, кодогенерация по OpenAPI
* **Нативные модули:** `expo-camera`, `expo-av` / `expo-audio`, `expo-document-picker`, `expo-secure-store`, `expo-auth-session`

---

## Основные API-эндпоинты (через Gateway)

| Метод | Маршрут | Описание |
| :--- | :--- | :--- |
| `POST` | `/api/users/register` | Регистрация пользователя в Keycloak и получение токенов |
| `POST` | `/api/users/login` | Вход и получение Access/Refresh JWT-токенов |
| `GET` | `/api/nutrition/today?date=YYYY-MM-DD` | Дневная сводка КБЖУ и список приёмов пищи (с кэшем Redis) |
| `POST` | `/api/meals/photo` | Распознавание блюд и КБЖУ по фотографии (`multipart/form-data`) |
| `POST` | `/api/meals/audio` | Распознавание блюд и КБЖУ по голосовой записи (`multipart/form-data`) |
| `POST` | `/api/labs/upload` | Загрузка бланка анализа (PDF/фото) на фоновую обработку (`202 Accepted`) |
| `GET` | `/api/tasks/{taskId}` | Проверка статуса фоновой задачи обработки анализа |
| `GET` | `/api/labs/{reportId}` | Получение распарсенных биомаркеров и рекомендаций по отчёту |

## Быстрый старт (Docker Compose)

### 1. Клонирование репозитория
Склонируйте проект и перейдите в папку `backend`:

```bash
git clone https://github.com/DeimosCreator/NutriAdapt.git
cd NutriAdapt/backend
```

### 2. Подготовка окружения
Создайте файл `.env` в папке `backend` (рядом с `docker-compose.yml`) и заполните переменные:

```env
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres

RABBITMQ_USER=guest
RABBITMQ_PASSWORD=guest

S3__AccessKey=rustfsadmin
S3__SecretKey=rustfsadmin123

KEYCLOAK_ADMIN=admin
KEYCLOAK_ADMIN_PASSWORD=admin
KEYCLOAK_URL=http://keycloak:8080
KEYCLOAK_REALM=NutriAdaptRealm
KEYCLOAK_ADMIN_CLIENT_ID=your-admin-client
KEYCLOAK_ADMIN_CLIENT_SECRET=your-secret
KEYCLOAK_LOGIN_CLIENT_ID=your-login-client
KEYCLOAK_AUTHORITY=http://localhost:3240/realms/NutriAdaptRealm
KEYCLOAK_METADATA_ADDRESS=http://keycloak:8080/realms/NutriAdaptRealm/.well-known/openid-configuration

AI__APIKEY=sk-or-v1-your-openrouter-key
AI__FastModel=openai/gpt-5-nano
AI__SmartModel=openai/gpt-5-mini
AI__VisionModel=openai/gpt-5-mini
AI__AudioModel=openai/whisper-1
```

### 3. Запуск контейнеров
```bash
docker compose up -d --build
```
*(Миграции PostgreSQL для `NutritionService` и `LabService` применяются автоматически при старте контейнеров).*

### 4. Первичная настройка сервисов
1. **RustFS (S3):** откройте `http://localhost:9001` (логин/пароль из `S3__AccessKey` / `S3__SecretKey`) и создайте 3 бакета:
   * `meal-images`
   * `meal-audio`
   * `lab-reports`
2. **Keycloak:** откройте `http://localhost:3240`, настройте Realm `NutriAdaptRealm`, включите `Direct access grants` на клиенте входа и выдайте роль `manage-users` сервисному аккаунту админ-клиента.
3. **Swagger UI (Gateway):** откройте `http://localhost:1523/swagger` для тестирования всех микросервисов из единой точки.
4. **RabbitMQ UI:** `http://localhost:15672` (`guest` / `guest`).

---

## Команда

* **Шустов Андрей Романович** ([@DeimosCreator](https://github.com/DeimosCreator)) — Backend-разработка, микросервисная архитектура, AI-интеграции
* **Неменов Семён Даниилович** ([@Cinoc867](https://github.com/Cinoc867)) — Frontend-разработка (React Native / Expo)
