# Git (особистий GitHub) + деплой на Cloudflare

## 1. Створити репо на GitHub (особистий акаунт)

1. Зайди на [github.com](https://github.com) під **ValeriiaProkhina**.
2. **New repository** → назва, наприклад `lilulu-frontend` (або `terminal-client`).
3. **Не** стави галочки "Add a README" / "Add .gitignore" — репо має бути порожнім.
4. Скопіюй URL клону через SSH для цього репо, наприклад:  
   `git@github.com-personal:ValeriiaProkhina/lilulu-frontend.git`.

---

## 2. Ініціалізація Git і перший пуш

У терміналі в папці проєкту (`/Users/user/Sites/frontend`):

```bash
# Переконайся, що використовуєш особистий хост (github.com-personal)
git init
git branch -M main
git add .
git status   # перевір, що .env та node_modules не потрапили (їх ігнорує .gitignore)
git commit -m "Initial commit: Vite + React frontend"
git remote add origin git@github.com-personal:ValeriiaProkhina/НАЗВА_РЕПО.git
git push -u origin main
```

Замість `НАЗВА_РЕПО` підстав реальну назву репозиторію.

---

## 3. Робота в гілках (feature/frontend/header тощо)

Щоб не ламати `main`, працюй у окремих гілках і мерджи після перевірки.

```bash
# Нова гілка для таски (наприклад header)
git checkout main
git pull origin main
git checkout -b feature/frontend/header

# Працюєш, комітиш
git add .
git commit -m "feat: add header layout"

# Пушиш гілку на GitHub
git push -u origin feature/frontend/header
```

На GitHub можна створити **Pull Request** з `feature/frontend/header` → `main`, переглянути зміни і змерджити.  
Або злити локально і запушити:

```bash
git checkout main
git merge feature/frontend/header
git push origin main
```

Інші приклади гілок: `feature/frontend/footer`, `fix/auth-redirect`, `chore/deps-update`.

---

## 4. Деплой на Cloudflare (без Warden/tunnel)

Це **статичний фронтенд** (Vite збирає в `dist/`). Для такого проєкту підходить **Cloudflare Pages** — без тунелів і серверів.

### Варіант A: Підключити GitHub до Cloudflare Pages (найпростіше)

1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Connect to Git**.
2. Обери **GitHub** і дозволь доступ до репо (особистого).
3. Обери репозиторій і гілку (наприклад `main`).
4. Налаштування збірки:
   - **Build command:** `npm run build`
   - **Build output directory:** `dist`
   - **Root directory:** залиш порожнім (або `/`).
5. **Environment variables:**
   - `NODE_VERSION` = `20` (або як у тебе в `.nvmrc`)
   - **Проксі (рекомендовано):** `BACKEND_URL` = URL бекенда (наприклад `http://195.211.96.72`). Фронт використовує відносні шляхи `/api`, `/ws` — Cloudflare Functions їх проксують. Див. [CLOUDFLARE_PROXY.md](./CLOUDFLARE_PROXY.md).
   - **Без проксі:** `VITE_BACKEND_URL` = URL API (тоді запити йдуть напряму на бекенд; можливі CORS та mixed content).
6. **Save and Deploy**. Після деплою отримаєш URL типу `назва-проєкту.pages.dev`.

### Варіант B: Деплой через Wrangler CLI

Якщо хочеш деплоїти з терміналу:

```bash
npm install -g wrangler
wrangler login
# У папці проєкту після першого build:
npx wrangler pages deploy dist --project-name=НАЗВА_ПРОЄКТУ
```

Проєкт спочатку треба створити в Dashboard (Workers & Pages → Create → Pages → прямый upload або connect Git), щоб з’явилось **project name**.

### Домен lilulu.pp.ua

Після першого деплою в Cloudflare Pages:

1. **Pages** → твій проєкт → **Custom domains** → **Set up a custom domain**.
2. Введи `lilulu.pp.ua` (або піддомен, наприклад `app.lilulu.pp.ua`).
3. Домен уже на Cloudflare — DNS підтягнеться автоматично (або додасться CNAME на `назва-проєкту.pages.dev`).

SPA (React) на Pages працює без додаткової конфігурації: якщо в `dist/` немає `404.html`, усі маршрути віддають `index.html`.

---

## 5. Підсумок

| Що | Як |
|----|-----|
| Репо | GitHub (особистий), клон через `git@github.com-personal:ValeriiaProkhina/репо.git` |
| Гілки | `feature/frontend/header`, `fix/...` тощо → PR або merge в `main` |
| Деплой | Cloudflare Pages (GitHub connect або `wrangler pages deploy dist`) |
| Домен | Custom domain у Pages → `lilulu.pp.ua` |
| Бекенд | Проксі через `BACKEND_URL` (рекомендовано) або `VITE_BACKEND_URL` |

Warden/tunnel на роботі потрібен був для доступу до внутрішніх сервісів. Для статичного фронту на Cloudflare Pages достатньо Git + збірки в `dist` і підключеного домену.
