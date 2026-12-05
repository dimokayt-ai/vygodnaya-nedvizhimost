# Security report

- Цель: https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/
- Дата: 2026-12-05T14:13:33.053Z
- Проверено автоматически: GET /vygodnaya-nedvizhimost/, security headers, cookies, CORS, http->https, external scripts, forms, html, exposed files, error pages, robots.txt
- Сводка: high=1 medium=1 low=5 info=1

| ID | Severity | Проблема | Где | Доказательство | Как чинить | Статус |
|---|---|---|---|---|---|---|
| SEC-H-content-security-policy | high | Нет CSP | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "content-security-policy" отсутствует | Добавь Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' | open |
| SEC-CLICKJACK | medium | Нет защиты от clickjacking | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | нет X-Frame-Options и frame-ancestors | X-Frame-Options: DENY или frame-ancestors 'none' | open |
| SEC-CORS-STAR | low | CORS открыт для всех | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | ACAO: * | Если API с данными — ограничь origin. | open |
| SEC-H-permissions-policy | low | Нет Permissions-Policy | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "permissions-policy" отсутствует | Permissions-Policy: camera=(), microphone=(), geolocation=() | open |
| SEC-H-referrer-policy | low | Нет Referrer-Policy | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "referrer-policy" отсутствует | Referrer-Policy: strict-origin-when-cross-origin | open |
| SEC-H-x-content-type-options | low | Нет nosniff | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "x-content-type-options" отсутствует | X-Content-Type-Options: nosniff | open |
| SEC-SRI | low | Внешние скрипты без SRI | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | https://cdn.jsdelivr.net/npm/gsap@3/dist/gsap.min.js, https://cdn.jsdelivr.net/npm/gsap@3/dist/ScrollTrigger.min.js | Добавь integrity + crossorigin или self-host. | open |
| SEC-INLINE | info | Инлайновые скрипты | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | 6 шт. | Для строгого CSP понадобятся nonce/hash. | open |

## Ручной разбор (шаг 2)

| ID | Severity | Проблема | Доказательство / влияние | Статус |
|---|---|---|---|---|
| SEC-M-secrets | info (чисто) | Секретов в коде нет | В HTML/JS/JSON-LD нет ключей и токенов; репозиторий публичный по замыслу, секретов в нём нет | — |
| SEC-M-form | info | Форма никуда не пишет | `data-endpoint=""`, JS отменяет submit, фейкового успеха нет → CSRF-поверхности нет. При подключении реального приёма заявок нужен токен/лимит на бэкенде | — |
| SEC-M-links | info (чисто) | `target=_blank` не используется | Все внешние ссылки (Wikimedia, wa.me) открываются в той же вкладке | — |
| SEC-M-sourcemap | info (чисто) | Source maps не отдаются | В репозитории только site-файлы | — |
| SEC-M-hosting | medium (архитектурно) | GitHub Pages не даёт ставить свои HTTP-заголовки | CSP/X-Frame-Options/Permissions-Policy/Referrer-Policy/nosniff/CORS настраиваются только на стороне хостинга. Частичный обход для CSP — `<meta http-equiv="Content-Security-Policy">` (frame-ancestors через meta игнорируется). Полное лечение — хостинг с управлением заголовками (htmlkin.ru / Netlify / Cloudflare Pages) | open |

## Итог ручного разбора

Все автоматические high/medium сводятся к одной причине: **хостинг не позволяет управлять заголовками ответа**. На сайте нет секретов, форм с отправкой, авторизации и загрузки файлов — поверхности атаки минимальны для статического лендинга. Единственная находка, полностью чинимая в коде без смены хостинга, — **SEC-SRI** (самостоятельный хостинг gsap вместо CDN) и, опционально, **SEC-INLINE + meta-CSP** (вынос всех скриптов в файлы + `<meta>` CSP с хешами).
