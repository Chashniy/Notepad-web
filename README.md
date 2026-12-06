# Notepad-web

Notepad-web — веб-приложение для создания и управления заметками и чек-листами с авторизацией пользователей.

Приложение позволяет хранить заметки отдельно от чек-листов и прикреплять существующие заметки к элементам чек-листа.

## Возможности

### Заметки

- Регистрация и авторизация пользователей.
- Аутентификация с использованием JWT.
- Создание, просмотр, редактирование и удаление заметок.
- Поиск по заметкам.
- Светлая и тёмная темы оформления.
- Сохранение выбранной темы между перезапусками браузера.

### Чек-листы

- Создание, просмотр, редактирование и удаление чек-листов.
- Отдельные заголовок и текстовое содержимое для каждого элемента чек-листа.
- Отметка выполнения и отмена выполнения элементов.
- Прикрепление существующих заметок к элементам чек-листа.
- Просмотр содержимого прикреплённых заметок непосредственно в чек-листе.
- Переход к исходной заметке для её редактирования.
- Ограничение количества прикреплённых заметок — не более четырёх на один элемент чек-листа.

Заметки и элементы чек-листа являются разными сущностями. Прикрепление заметки не создаёт её копию: чек-лист хранит связь с исходной заметкой.

### Безопасность

- JWT-аутентификация запросов к защищённым API.
- Серверный отзыв JWT с использованием Redis blacklist.
- Проверка принадлежности заметок и элементов чек-листа пользователю.

## Технологический стек

### Frontend

- React 19
- TypeScript
- Vite 6
- React Router
- Lucide React

### Backend

- ASP.NET Core 9
- Entity Framework Core 9
- Pomelo Entity Framework Core MySQL
- JWT Bearer Authentication

### Хранение данных

- MariaDB 11 — основная база данных.
- Redis 7 — хранение отозванных JWT.

### Инфраструктура

- Docker
- Docker Compose
- Nginx

## Архитектура

Приложение состоит из следующих компонентов:

| Компонент | Назначение |
|---|---|
| Frontend | Пользовательский интерфейс |
| AuthService | Регистрация, авторизация и управление JWT |
| WorkspaceService | Работа с заметками и чек-листами |
| MariaDB | Хранение пользователей, заметок и чек-листов |
| Redis | Хранение blacklist отозванных токенов |
| Nginx | Единая точка входа и маршрутизация запросов |
| migrator-auth | Применение миграций AuthService |
| migrator-workspace | Применение миграций WorkspaceService |

### AuthService

Отвечает за регистрацию пользователей, авторизацию и выпуск JWT.

При завершении сессии идентификатор токена добавляется в Redis blacklist. Это позволяет отзывать токены до истечения их срока действия.

### WorkspaceService

Объединяет работу с заметками и чек-листами.

Сервис предоставляет API для:
- создания, получения, редактирования и удаления заметок;
- создания, получения, редактирования и удаления элементов чек-листа;
- изменения состояния выполнения;
- прикрепления и открепления заметок.

Заметки и чек-листы используют общую базу данных MariaDB, но остаются отдельными сущностями.

### MariaDB и миграции

Для работы с базой данных используется Entity Framework Core.

Миграции разделены по контекстам:
- `migrator-auth` — схема данных AuthService;
- `migrator-workspace` — схема данных WorkspaceService.

Оба мигратора используют базу данных `notebook`.

### Redis

Redis используется как общее хранилище отозванных JWT для backend-сервисов.

### Nginx

Nginx является единой точкой входа приложения. Он обслуживает frontend и перенаправляет API-запросы соответствующим backend-сервисам.

## Запуск проекта

Для запуска требуется Docker с поддержкой Docker Compose.

Перед запуском необходимо создать файл `.env` в корневой директории проекта.

### Настройка переменных окружения

Создайте `.env`:

```env
DB_ROOT_PASSWORD=replace_with_root_password
DB_PASSWORD=replace_with_app_password
JWT_KEY=replace_with_long_random_secret
CORS_ORIGIN=http://localhost
```

Замените значения паролей и JWT-ключа на собственные секреты.

Для генерации случайной строки можно использовать:

```bash
openssl rand -hex 32
```

Команду можно выполнить отдельно для каждого секрета.

Файл `.env` содержит секретные данные и не должен добавляться в Git.

### Linux

Клонирование репозитория:

```bash
mkdir -p ~/Projects
cd ~/Projects
git clone https://github.com/Chashniy/Notepad-web.git
cd Notepad-web
```

Создайте и заполните `.env`, затем соберите и запустите приложение:

```bash
docker compose up --build -d
```

Проверка состояния контейнеров:

```bash
docker compose ps -a
```

Просмотр логов:

```bash
docker compose logs -f
```

После успешного запуска приложение доступно по адресу:

http://localhost

### Windows (WSL 2)

Для разработки под Windows рекомендуется использовать следующую конфигурацию:

- Windows 10 или Windows 11 с поддержкой WSL 2;
- Ubuntu 24.04 LTS;
- Docker Desktop с включённым WSL 2 backend.

#### 1. Установка WSL и Ubuntu

Откройте PowerShell от имени администратора и выполните:

```powershell
wsl --install -d Ubuntu-24.04
```

Если потребуется, перезагрузите компьютер и завершите первоначальную настройку Ubuntu.

Обновите WSL:

```powershell
wsl --update
```

Установите WSL 2 в качестве версии по умолчанию:

```powershell
wsl --set-default-version 2
```

Проверьте установленный дистрибутив:

```powershell
wsl -l -v
```

Для Ubuntu в столбце `VERSION` должно отображаться значение `2`.

#### 2. Установка Docker Desktop

Установите Docker Desktop для Windows:

https://docs.docker.com/desktop/setup/install/windows-install/

В настройках Docker Desktop:

1. В разделе **General** включите **Use the WSL 2 based engine**.
2. В разделе **Resources → WSL Integration** включите интеграцию с `Ubuntu-24.04`.
3. Убедитесь, что Docker Desktop использует Linux containers.

После настройки Docker команды `docker` и `docker compose` должны быть доступны непосредственно из терминала Ubuntu.

При использовании Docker Desktop с WSL Integration не требуется отдельно устанавливать Docker Engine внутри Ubuntu.

#### 3. Клонирование проекта

Откройте терминал Ubuntu и выполните:

```bash
mkdir -p ~/Projects
cd ~/Projects
git clone https://github.com/Chashniy/Notepad-web.git
cd Notepad-web
```

**Важно:** храните проект внутри файловой системы Linux, например в `~/Projects/Notepad-web`, а не в `/mnt/c/...`.

Это обеспечивает более высокую производительность Docker и корректную работу отслеживания изменений файлов.

#### 4. Настройка и запуск

Создайте `.env` в корневой директории проекта:

```bash
nano .env
```

Добавьте переменные окружения:

```env
DB_ROOT_PASSWORD=replace_with_root_password
DB_PASSWORD=replace_with_app_password
JWT_KEY=replace_with_long_random_secret
CORS_ORIGIN=http://localhost
```

Сохраните файл и выполните:

```bash
docker compose up --build -d
```

Проверка контейнеров:

```bash
docker compose ps -a
```

Просмотр логов:

```bash
docker compose logs -f
```

Приложение будет доступно из Windows по адресу:

http://localhost

#### Полезные ссылки

- [Установка WSL](https://learn.microsoft.com/en-us/windows/wsl/install)
- [Настройка среды разработки WSL](https://learn.microsoft.com/en-us/windows/wsl/setup/environment)
- [Docker Desktop и WSL 2](https://docs.docker.com/desktop/features/wsl/)
- [Рекомендации по работе с Docker Desktop и WSL](https://docs.docker.com/desktop/features/wsl/best-practices)

## Docker Compose

В `docker-compose.yml` определены следующие сервисы:

| Сервис | Назначение |
|---|---|
| `nginx` | Входная точка приложения |
| `frontend` | Сборка frontend |
| `auth` | Backend авторизации |
| `workspace` | Backend заметок и чек-листов |
| `mariadb` | Основная база данных |
| `redis` | Хранилище отозванных JWT |
| `migrator-auth` | Миграции AuthService |
| `migrator-workspace` | Миграции WorkspaceService |

Миграции выполняются автоматически при запуске Compose. Backend-сервисы ожидают успешного завершения соответствующих миграторов.

MariaDB использует именованный Docker volume `mariadb_data`, поэтому данные сохраняются между остановками и пересозданием контейнеров.

### Остановка приложения

```bash
docker compose down
```

Команда останавливает и удаляет контейнеры, но сохраняет данные в Docker volumes.

## Миграции базы данных

Для управления схемой базы данных используются Entity Framework Core Migrations.

Миграции разделены между двумя контекстами:

- `migrator-auth` — миграции AuthService;
- `migrator-workspace` — миграции WorkspaceService.

При обычном запуске через `docker compose up --build -d` миграторы запускаются автоматически до соответствующих backend-сервисов.

Для просмотра логов миграций:

```bash
docker compose logs migrator-auth
docker compose logs migrator-workspace
```

Для проверки завершения миграторов:

```bash
docker compose ps -a
```

Успешно завершившиеся контейнеры миграторов могут иметь статус `Exited (0)`. Это нормальное поведение: мигратор выполняет свою задачу и завершает работу.

## JWT Blacklist

Для отзыва JWT используется Redis.

Обычный JWT остаётся действительным до истечения срока действия. Поэтому одного удаления токена на стороне frontend недостаточно: уже выданный токен продолжает приниматься backend-сервисами.

Для реализации серверного отзыва используется Redis blacklist.

### Принцип работы

1. При авторизации AuthService выдаёт JWT с уникальным идентификатором `jti`.
2. При завершении сессии AuthService добавляет идентификатор токена в Redis.
3. Для записи устанавливается TTL, соответствующий оставшемуся времени жизни JWT.
4. AuthService и WorkspaceService проверяют наличие идентификатора токена в blacklist.
5. Если токен отозван, запрос отклоняется с ответом `401 Unauthorized`.
6. После истечения срока действия токена запись автоматически удаляется из Redis.

Redis используется как общее хранилище отозванных токенов для обоих backend-сервисов.

При недоступности Redis проверка отзыва токена не должна считаться успешно пройденной: запрос отклоняется.

### Проверка Redis

Получение списка ключей:

```bash
docker compose exec redis redis-cli KEYS '*'
```

Проверка существования ключа:

```bash
docker compose exec redis redis-cli EXISTS "notebook:revoked:<jti>"
```

Проверка оставшегося времени жизни записи:

```bash
docker compose exec redis redis-cli TTL "notebook:revoked:<jti>"
```

Вместо `<jti>` указывается идентификатор конкретного токена.

**Примечание:** Redis blacklist реализован через `IDistributedCache` библиотеки StackExchange.Redis. Значения хранятся в Redis в виде Hash, поэтому команда `GET` для таких ключей может возвращать `WRONGTYPE`. Для проверки наличия записи и её срока действия используются `EXISTS` и `TTL`.

## Структура проекта

```text
Notepad-web/
├── backend/
│   ├── AuthService/
│   │   ├── Controllers/
│   │   ├── Data/
│   │   ├── Migrations/
│   │   ├── Models/
│   │   └── Services/
│   └── WorkspaceService/
│       ├── Controllers/
│       ├── Data/
│       ├── Dtos/
│       ├── Migrations/
│       └── Models/
├── frontend/
│   └── src/
│       ├── api/
│       ├── auth/
│       ├── components/
│       ├── contexts/
│       ├── hooks/
│       ├── navigation/
│       ├── pages/
│       ├── styles/
│       └── types/
├── docker-compose.yml
├── nginx.conf
├── README.md
└── Troubleshooting.md
```

## Примечания

- Для сохранения данных MariaDB используется Docker volume `mariadb_data`.
- Redis используется для хранения отозванных JWT.
- Миграции AuthService и WorkspaceService выполняются независимо.
- Nginx выступает единой точкой входа для frontend и backend.
- Заметки и элементы чек-листа являются разными сущностями.
- Прикрепление заметки к элементу чек-листа создаёт связь с существующей записью, а не копию.
- Секреты и параметры подключения задаются через переменные окружения.