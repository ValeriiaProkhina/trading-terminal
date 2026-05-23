# Frontegra — Frontend (Trading Platform)

Коротко:

- Это клиентская часть торговой платформы и маркетингового сайта.
- После входа пользователь попадает в терминал: графики, сделки, портфель, депозиты, профиль, уведомления.
- На мобильных устройствах есть отдельный экран «Home» с балансом, рынками и быстрыми действиями.
- Маркетинговые страницы: главная, о компании, новости, раздел Trade и др.

Основные модули:

| Модуль                             | Где в проекте                                                            |
| ---------------------------------- | ------------------------------------------------------------------------ |
| Маркетинговый сайт                 | `App.tsx` (маршруты `/`, `/about`, `/news`, `/trade/...`)                |
| Торговый терминал                  | `components/TradingTerminal.tsx`                                         |
| Мобильный Home                     | `components/MobileHomePage.tsx` + overlay в `App.tsx`                    |
| График TradingView                 | `components/trading/useTradingViewWidget.ts`, `public/charting_library/` |
| Поток котировок / datafeed         | `components/trading/datafeed.ts`                                         |
| Статический контент (новости, FAQ, контакты) | `data/newsArticles.ts`, `data/faqHelpCenter.ts`, `data/contactInfo.ts` |
| Переводы интерфейса                | `translations.ts`                                                        |

Подробное описание API для backend: **`API_REFERENCE.md`** в корне проекта.

---

# Технологии

- **React 18** + **TypeScript**
- **Vite 7** — сборка и dev-сервер
- **React Router** — страницы маркетинга
- **Tailwind CSS** — стили
- **TradingView Charting Library** — график в терминале (`public/charting_library/`)
- **Radix UI** — базовые UI-компоненты (`components/ui/`)
- **Lucide React** — иконки
- **Vitest** — тесты

---

# Запуск проекта

Требования: **Node.js ≥ 20.19.0** (в проекте указано в `.nvmrc`: `20.19.6`).

```bash
npm install
npm run dev      # dev-сервер на http://localhost:3000
npm run build    # production-сборка в dist/
npm run preview  # локальный просмотр собранного dist/
npm test         # unit-тесты (Vitest)
```

### Dev и backend

В режиме разработки Vite проксирует запросы:

- `/api` → backend (по умолчанию `http://localhost:3001`)
- `/ws` → WebSocket backend

Целевой URL backend в dev задаётся переменной **`BACKEND_URL`** (см. ниже) — только для `vite.config.ts`, не для браузера.

Без работающего backend терминал, авторизация и котировки работать не будут.

---

# Environment Variables

Переменные, которые реально используются в коде:

| Переменная                | Где                      | Назначение                                                                                                                        |
| ------------------------- | ------------------------ | --------------------------------------------------------------------------------------------------------------------------------- |
| `VITE_BACKEND_URL`        | `config.ts`              | URL backend при **сборке**. Если не задан — браузер ходит на **тот же origin** (`/api`, `/ws`). Пример: `https://api.example.com` |
| `BACKEND_URL`             | `vite.config.ts`         | Только **dev**: куда проксировать `/api` и `/ws`. По умолчанию `http://localhost:3001`                                            |
| `VITE_PUBLIC_AUTH_PREFIX` | `utils/authPublicApi.ts` | Префix auth-эндпоинтов. По умолчанию `/api/v1/auth`. Для старого API: `/api/auth`                                                 |
| `VITE_SITE_ID`            | `utils/authPublicApi.ts` | Числовой `site_id` в теле регистрации (если задан)                                                                                |

Файла `.env` в репозитории нет — переменные задаются при сборке или в CI.

**Секреты в frontend не хранятся.** JWT после логина лежит в `localStorage` (`auth_token`).

### Deploy (Cloudflare Pages)

В `functions/api/[[path]].ts` для прокси API нужны переменные окружения платформы:

- `BACKEND_URL` — адрес backend
- `BACKEND_HOST` (опционально) — заголовок Host, если backend по IP

---

# Структура проекта

```
frontend/
├── App.tsx              # Точка маршрутизации: маркетинг + терминал + mobile home
├── main.tsx             # Вход React
├── config.ts            # URL backend (VITE_BACKEND_URL)
├── translations.ts      # Тексты UI (en, ru, es, pl)
├── API_REFERENCE.md     # Документация HTTP/WebSocket API для backend
│
├── components/          # Страницы и UI
│   ├── trading/         # Панели терминала, datafeed, TradingView hook
│   ├── news/            # Страница новостей
│   ├── faq/             # FAQ
│   ├── forms/           # Формы (регистрация, контакты)
│   └── ui/              # Общие UI-компоненты
│
├── data/                # Статический контент (новости, FAQ, contactInfo.ts)
├── hooks/trading/       # Хуки терминала (баланс, ордера, WebSocket списка инструментов)
├── contexts/            # TradingContext — общее состояние терминала
├── utils/               # authFetch, logger, helpers
├── config/              # Навигация, feature flags
├── styles/              # CSS (globals, terminal)
├── public/              # Статика: картинки, иконки, charting_library
├── tests/               # Vitest
└── functions/           # Cloudflare proxy /api (опционально)
```

Отдельной папки `pages/` или `services/` нет — API-вызовы идут через `utils/authFetch.ts`, `config.ts` и напрямую из компонентов терминала.

---

# Trading / WebSocket

### TradingView (график)

- Библиотека: **`public/charting_library/`** (должна отдаваться статикой на том же домене).
- Подключение виджета: **`components/trading/useTradingViewWidget.ts`**
- Используется в **`components/TradingTerminal.tsx`**

### Datafeed (свечи на графике)

- **`components/trading/datafeed.ts`**
- WebSocket: **`/ws/datafeed`** (с JWT в query: `?token=...`)
- Подписки на символ/таймфрейм: сообщения `subscribe` / `unsubscribe`, обновления `bar_update`
- История свечей: HTTP **`/api/instruments/{symbol}`** и chart API (см. `API_REFERENCE.md`)

### Основной WebSocket (цены в списке инструментов)

- **`hooks/trading/useWebSocket.ts`** — канал **`/ws`**, события `price_update`
- Подключается из облегчённого **`components/trading/TradingTerminal.tsx`** (обёртка с TradingProvider)
- Полный терминал **`components/TradingTerminal.tsx`** также работает с WebSocket и ордерами (см. `API_REFERENCE.md`, разделы 17–18)

### Авторизованные HTTP-запросы

- **`utils/authFetch.ts`** — добавляет `Authorization: Bearer {token}` к `/api/...`

---

# Mobile Version

- На экранах **&lt; 768px** после входа (`#terminal`) показывается **Mobile Home**, а не сразу полный терминал.
- Нижняя навигация: **`components/trading/MobileBottomNav.tsx`** (Home, Trade, Portfolio, Asset).
- Mobile Home: **`components/MobileHomePage.tsx`** — баланс, избранное, рынки, новости, быстрые кнопки.
- Переход в терминал: смена `currentPage` в **`App.tsx`** (`mobile-home` ↔ `terminal`). Оба слоя остаются в DOM (нужно для стабильности на iOS Safari).
- Адаптив: классы Tailwind (`md:hidden`, `md:` breakpoints), отдельные mobile-компоненты (`Mobile*`).

---

# Новости

### Как устроено

Новости **не загружаются с backend**. Весь контент лежит в файле:

**`data/newsArticles.ts`**

Там массив **`NEWS_ARTICLES`** и вспомогательные данные.

### Где отображаются

| Место                   | Маршрут / файл                                   |
| ----------------------- | ------------------------------------------------ |
| Блок на главной (Pulse) | `components/Pulse.tsx` → ссылка на `/news`       |
| Страница новостей       | `/news` → `components/news/NewsPage.tsx`         |
| Статья                  | `/news/:slug` → `components/NewsArticlePage.tsx` |
| Карточки на mobile home | `components/MobileHomeInsightsSection.tsx`       |

### Как добавить или изменить новость

1. Открыть **`data/newsArticles.ts`**
2. Добавить объект в **`NEWS_ARTICLES`** или отредактировать существующий
3. **`slug`** — уникальный, используется в URL (`/news/my-article-slug`)
4. Пересобрать и задеплоить frontend

### Поля статьи (`NewsArticle`)

| Поле                         | Назначение                                                                                                      |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------- |
| `slug`                       | URL статьи                                                                                                      |
| `date`, `dateIso`            | Дата для карточки                                                                                               |
| `image`                      | Картинка (URL или путь в `/public`)                                                                             |
| `category`                   | Категория (Stocks & ETFs, Crypto и т.д.)                                                                        |
| `pulseTab`                   | `'market'` — показывается во вкладке Market; `'events'` — для событий (на home в insights идут только `market`) |
| `title`, `description`       | Заголовок и краткое описание (EN)                                                                               |
| `title_ru`, `description_ru` | RU (опционально)                                                                                                |
| `title_es`, `description_es` | ES (опционально)                                                                                                |
| `title_pl`, `description_pl` | PL (опционально)                                                                                                |
| `lead`                       | Вводный абзац на странице статьи                                                                                |
| `blocks`                     | Тело статьи: `{ type: 'p' \| 'h2' \| 'ul', ... }`                                                               |
| `content`                    | Короткий текст (legacy / SEO)                                                                                   |
| `readingTime`, `author`      | Мета на странице статьи                                                                                         |
| `eventSchedule`              | Опционально для event-материалов                                                                                |

Локализация заголовков/описаний: функция **`getLocalizedArticle()`** в том же файле.

### Экономический календарь на `/news`

Вкладка **Calendar** на `/news?tab=calendar` — это **виджет TradingView** (внешний script), не наш API.

В `data/newsArticles.ts` есть **`ECONOMIC_CALENDAR_ROWS`** и компонент **`components/news/CalendarRow.tsx`**, но сейчас они **не подключены** к странице — календарь на сайте идёт через TradingView embed.

---

# FAQ

### Как устроено

Контент FAQ — **статический**, в файле:

**`data/faqHelpCenter.ts`**

Категории и список вопросов (заголовки) для языков: **en, ru, es, pl**.

### Где отображается

- `/faq` — список категорий (`components/faq/FaqIndexPage.tsx`)
- `/faq/c/:slug` — категория со списком вопросов (`components/faq/FAQCategoryPage.tsx`)

Маршруты есть в **`App.tsx`**.

### Важно: FAQ сейчас частично скрыт

В **`config/siteFeatures.ts`**: `FAQ_NAV_ENABLED = false` — пункт FAQ **не показывается в меню**, но страница **`/faq` открывается по прямой ссылке**.

### Как добавить категорию или вопрос

1. Открыть **`data/faqHelpCenter.ts`**
2. В массив нужного языка (`EN`, `RU`, `ES`, `PL`) добавить категорию или статью в `articles: [{ id, title }]`
3. `slug` категории должен быть из списка **`FAQ_CATEGORY_SLUGS`**: `general`, `getting-started`, `funding`, `platform`, `security`, `compliance`
4. Пересобрать frontend

### Как «удалить» или скрыть

- **Скрыть из меню:** уже выключено через `FAQ_NAV_ENABLED`
- **Убрать вопрос:** удалить запись из `articles` в нужном языке
- **Убрать категорию:** удалить объект категории из массива языка

### Тексты ответов

Сейчас при клике на вопрос показывается **toast-подсказка**, а не полная статья. Полных текстов ответов в data-файле **нет** — только заголовки. Чтобы FAQ стал полноценным, нужно доработать контент и UI (отдельная задача).

---

# Контакты

Страница **`/contacts`** (`components/ContactsPage.tsx`). Backend не используется.

### Что редактировать

| Файл | Содержимое |
|------|------------|
| **`data/contactInfo.ts`** | Телефон и все email (один раз для всего сайта) |
| **`translations.ts`** → `contactsPage` | Заголовки, подписи, описания отделов (en / ru / es / pl) |

### `data/contactInfo.ts`

```ts
export const CONTACT_INFO = {
  phone: '...',           // сейчас заглушка +1 (___) ___-____
  primaryEmail: '...',    // общий email + mailto-ссылки
  departments: {
    trading: '...',
    finance: '...',
    legal: '...',
    support: '...',
    verification: '...',
    vip: '...',
  },
};
```

После правок: **`npm run build`** → деплой.

Hero-картинка: **`public/images/contacts-page/contacts-hero-office.webp`**.

Кнопка у блока телефона открывает **mailto** на `primaryEmail`, не `tel:`.

---

# Production Notes

### Node.js

- Минимум: **20.19.0** (`package.json` → `engines`)
- Рекомендуется: версия из **`.nvmrc`** (`20.19.6`)

### Сборка

```bash
npm run build
```

Результат: папка **`dist/`**. Её нужно отдавать как static site.

### Что должен настроить backend / DevOps

1. **Reverse proxy на одном origin с frontend:**
   - `/api` → backend
   - `/ws` и `/ws/datafeed` → backend (WebSocket)
2. **Либо** при сборке задать **`VITE_BACKEND_URL`**, если API на другом домене (нужен CORS на backend).
3. Раздавать **`public/charting_library/`** вместе со статикой (часть TradingView).

### Auth

- Логин: `POST /api/auth/login` (или v1 — см. backend)
- Токен хранится в браузере: `localStorage.auth_token`
- WebSocket datafeed передаёт token в query string

### Логирование в production

- В prod в консоли браузера глушатся `console.log` / `console.debug` (`main.tsx`)
- Datafeed пишет важные события через **`utils/logger.ts`** (warn/error + опционально info)

---

# Known Notes

Проверено по коду проекта:

| Тема                 | Детали                                                                                                                                         |
| -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| **Proxy обязателен** | Без прокси `/api` и `/ws` на тот же домен (или без `VITE_BACKEND_URL`) приложение в prod не заработает. См. `public/DEPLOY.txt`                |
| **TradingView**      | Нужна папка `public/charting_library/`. Лицензия TradingView — отдельно от этого README                                                        |
| **WebSocket**        | Два канала: `/ws` (цены) и `/ws/datafeed` (свечи). Оба должны быть доступны с frontend-домена                                                  |
| **Mobile iOS**       | Есть отдельная логика theme-color, safe-area, viewport (`utils/syncThemeColorMeta.ts`, `utils/stabilizeIOSViewport.ts`) — не ломать при деплое |
| **Языки UI**         | `en`, `ru`, `es`, `pl` — тексты в `translations.ts`                                                                                            |
| **FAQ в меню**       | Выключен флагом `FAQ_NAV_ENABLED`                                                                                                              |
| **Контакты**         | Заглушки phone/email — правка в **`data/contactInfo.ts`**                                                                                        |

---

# Полезные файлы

| Файл                     | Зачем                             |
| ------------------------ | --------------------------------- |
| `API_REFERENCE.md`       | Контракт API для backend          |
| `public/DEPLOY.txt`      | Краткое напоминание про proxy     |
| `config/siteFeatures.ts` | Feature flags (FAQ в меню и т.д.) |
| `config/nav.ts`          | Структура меню сайта              |
| `data/contactInfo.ts`    | Телефон и email для `/contacts`   |
| `translations.ts`        | Тексты UI и переводы              |
