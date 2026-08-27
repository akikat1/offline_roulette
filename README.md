# 🎰 ЖИВАЯ РУЛЕТКА | РЕАЛЬНОСТЬ

> **«Никаких чатов. Только встреча. Сегодня в 20:00»**  
> Игровой автомат по поиску приключений, спонтанных встреч и тусовок в реальном мире.

---

## ⚡ О проекте

«ЖИВАЯ РУЛЕТКА» решает проблему бесконечных переписок и срывов свиданий в дейтинговых приложениях:
- 🎲 **Живая Рулетка**: выбор формата (*Поболтать*, *Романтика*, *Без обязательств*) и времени (*Прямо сейчас*, *Через 1 час*, *В 20:00*). Карточки без лиц — только 3 ключевые характеристики.
- 📡 **Радар 100 метров (Режим Призрака)**: сканирование людей рядом в заведениях или на улице. При сближении менее 15 метров — уведомление «Призрак рядом! Засветиться».
- 👥 **Собери Пати (Ивенты & CS2)**: сборы компаний (3–5 человек) для CS2 в компьютерном клубе, покатушек на великах с гитарой, мафии или покера.
- 🏆 **Вечерний Куш**: ежедневный банк в 20:00. Система выбирает пару за столиком с выплатой куша за совместное фото.
- 🛡️ **Безопасность и "Третье место"**: встречи исключительно в белом списке публичных заведений, опознавательные метки на столах (шарф, книга, яркий стаканчик), секретные код-пароли и анти-флейк система.

---

## 🛠️ Стек технологий

- **Фронтенд**: [React 19](https://react.dev/), [TypeScript 5](https://www.typescriptlang.org/)
- **Сборщик**: [Vite 6](https://vitejs.dev/)
- **Стилизация**: [Tailwind CSS v4](https://tailwindcss.com/)
- **Иконки**: [Lucide React](https://lucide.dev/)
- **Анимации & Эффекты**: [Motion](https://motion.dev/), [Canvas-Confetti](https://www.npmjs.com/package/canvas-confetti)
- **Звуковой движок**: Синтезированный Web Audio API

---

## 🚀 Быстрый старт (Локальный запуск)

1. **Клонируйте репозиторий**:
   ```bash
   git clone https://github.com/ВАШ_АККАУНТ/zhivaya-roulette.git
   cd zhivaya-roulette
   ```

2. **Установите зависимости**:
   ```bash
   npm install
   ```

3. **Запустите сервер разработки**:
   ```bash
   npm run dev
   ```
   Приложение откроется по адресу `http://localhost:3000`.

4. **Сборка для продакшена**:
   ```bash
   npm run build
   ```
   Готовые файлы будут созданы в папке `dist/`.

---

## ☁️ Публикация в Cloudflare Pages

### Способ 1: Прямое подключение через GitHub (Самый простой)

1. Загрузите проект в ваш репозиторий на **GitHub**.
2. Перейдите в [Cloudflare Dashboard](https://dash.cloudflare.com/) → **Workers & Pages** → **Create application** → **Pages** → **Connect to Git**.
3. Выберите ваш репозиторий `zhivaya-roulette`.
4. Задайте настройки сборки (Build settings):
   - **Framework preset**: `Vite`
   - **Build command**: `npm run build`
   - **Build output directory**: `dist`
   - **Node.js Version**: `20` (или выше)
5. Нажмите **Save and Deploy**. Cloudflare автоматически соберет проект и предоставит бесплатный SSL-домен `*.pages.dev`.

---

### Способ 2: Деплой через Wrangler CLI (Консоль)

1. Установите Wrangler глобально (или используйте npx):
   ```bash
   npm install -g wrangler
   ```
2. Авторизуйтесь в Cloudflare:
   ```bash
   npx wrangler login
   ```
3. Соберите проект и опубликуйте:
   ```bash
   npm run build
   npx wrangler pages deploy dist --project-name=zhivaya-roulette
   ```

---

### Способ 3: Автодеплой через GitHub Actions (CI/CD)

В репозитории уже настроен пайплайн `.github/workflows/deploy.yml`.

Для активации добавьте в **Settings → Secrets and variables → Actions** вашего GitHub репозитория:
- `CLOUDFLARE_API_TOKEN` — ваш API токен из Cloudflare (с правами Cloudflare Pages: Edit).
- `CLOUDFLARE_ACCOUNT_ID` — ваш Account ID из Cloudflare Dashboard.

При каждом `git push` в ветку `main` приложение автоматически пересоберется и задеплоится в Cloudflare!

---

## 📁 Структура проекта

```
├── .github/
│   └── workflows/
│       └── deploy.yml        # CI/CD автодеплой в Cloudflare Pages
├── public/
│   ├── _headers              # HTTP-заголовки безопасности и кэширования
│   └── _redirects            # SPA роутинг fallback для Cloudflare Pages
├── src/
│   ├── components/           # UI компоненты (Рулетка, Радар, Пати, Модалки)
│   ├── data/                 # Модели данных, верифицированные заведения
│   ├── utils/                # Web Audio API синтезатор
│   ├── types.ts              # TypeScript интерфейсы
│   ├── App.tsx               # Корневой компонент приложения
│   └── main.tsx              # Точка входа React
├── wrangler.toml             # Конфигурация Cloudflare Pages / Workers
├── package.json              # Зависимости и скрипты
└── vite.config.ts            # Конфигурация Vite & Tailwind v4
```

---

## 📄 Лицензия

MIT License © 2026
