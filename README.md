# Maxim Partner — лендинг

Тёмный лендинг под партнёрство по росту оборота. Один HTML + Tailwind CDN + одна Vercel Serverless Function для отправки заявок в Telegram.

## Структура

```
04-site/
├── index.html         ← главная (синхронизирована с index-v2.html)
├── index-v2.html      ← рабочая версия (правки сюда, потом cp в index.html)
├── IMG_7386.JPG       ← фото Максима
├── api/
│   └── lead.js        ← Vercel Serverless Function (приём заявки + отправка в Telegram)
├── vercel.json        ← конфиг Vercel (cleanUrls, headers, кэш картинок)
├── .gitignore
└── README.md
```

## Как редактировать

Все секции HTML помечены комментариями `<!-- BL1: Hero -->`, `<!-- BL3: Проблема -->` и т.д.
Соответствуют блокам из `../03-site-brief.md`.

После правок в `index-v2.html` синхронизируй:
```bash
cp index-v2.html index.html
```

## Deploy: GitHub → Vercel

### Шаг 1. Создать репозиторий на GitHub

1. Зайти на https://github.com/new
2. Repository name: `maxim-partner-site` (или любое)
3. Public или Private — на твоё усмотрение
4. **Не отмечать** «Add a README», «Add .gitignore», «Choose a license» (всё уже есть локально)
5. Нажать «Create repository»
6. На следующем экране GitHub покажет команды. Возьми оттуда URL вида `https://github.com/USERNAME/maxim-partner-site.git`

### Шаг 2. Запушить локальный репозиторий

В терминале из папки `04-site/`:

```bash
git remote add origin https://github.com/USERNAME/maxim-partner-site.git
git branch -M main
git push -u origin main
```

(Локальный git init и первый commit уже сделаны, проверить: `git log --oneline`.)

### Шаг 3. Подключить к Vercel

1. Зайти на https://vercel.com/new
2. Import Git Repository → выбрать `maxim-partner-site`
3. Framework Preset: **Other** (статика + serverless functions)
4. Root Directory: оставить как есть (корень)
5. **Не нажимать Deploy сразу!** Сначала добавить env vars (см. шаг 4)

### Шаг 4. Добавить Environment Variables в Vercel

В разделе «Environment Variables» при импорте проекта добавить:

| Name | Value | Где взять |
|---|---|---|
| `TELEGRAM_BOT_TOKEN` | `123456:ABC-DEF...` | Создать бота через [@BotFather](https://t.me/BotFather) → команда `/newbot` |
| `TELEGRAM_CHAT_ID` | `123456789` или `-1001234...` | Написать боту [@userinfobot](https://t.me/userinfobot) → пришлёт твой ID. Для группы: добавить бота в группу, написать `/start@your_bot`, потом запросить `https://api.telegram.org/bot<TOKEN>/getUpdates` и взять `chat.id` |

Применить ко всем средам (Production, Preview, Development).

### Шаг 5. Deploy

После добавления env vars нажать «Deploy». Vercel соберёт проект и выдаст ссылку вида `https://maxim-partner-site.vercel.app`.

### Шаг 6. Подключить домен maxim-partner.kz

В Vercel → Settings → Domains → Add → ввести `maxim-partner.kz`.
Vercel покажет какие DNS-записи нужно прописать у регистратора. Обычно это `A` запись на `76.76.21.21` для корня и `CNAME` на `cname.vercel-dns.com` для `www`.

## Подключить Meta Pixel

1. Зайти в Meta Business Suite → Events Manager → Pixel
2. Скопировать Pixel ID (16-значное число)
3. В `index.html` (и `index-v2.html`) найти строку:
   ```javascript
   window.META_PIXEL_ID = 'META_PIXEL_ID';
   ```
4. Заменить `'META_PIXEL_ID'` на свой ID, например `'1234567890123456'`
5. Найти в `<noscript>` строку с `https://www.facebook.com/tr?id=META_PIXEL_ID...` и заменить там `META_PIXEL_ID` тем же числом
6. Закоммитить и запушить, Vercel передеплоит автоматически

После этого пиксель будет ловить:
- `PageView` при заходе
- `Lead` при успешной отправке формы

## Тестирование формы

После деплоя:
1. Открыть сайт на проде
2. Заполнить форму (любую — модалку, финальную, калькулятор)
3. В Telegram бот должен прислать сообщение в чат с распарсенными полями + данными калькулятора если они были
4. Если ничего не пришло — Vercel → Functions → /api/lead → Logs

## Локальная разработка

Полная локальная разработка с serverless функциями требует Vercel CLI:

```bash
npm i -g vercel
vercel login
vercel dev
```

Откроется на `http://localhost:3000` со всеми API. Без CLI можно открыть только статику двойным кликом по `index.html` — форма не будет отправляться.

## Команды Marketing OS

- `/onboarding` — пересмотр стратегии
- `/creatives` — крео под другие сегменты
- `/site-brief` — изменить ТЗ
- `/site-build` — пересобрать сайт
