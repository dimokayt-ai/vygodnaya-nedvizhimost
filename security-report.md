# Security report

- Цель: https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/
- Дата: 2026-12-05T14:30:30.569Z
- Проверено автоматически: GET /vygodnaya-nedvizhimost/, security headers, cookies, CORS, http->https, external scripts, forms, html, exposed files, error pages, robots.txt
- Сводка: high=1 medium=1 low=4 info=1

| ID | Severity | Проблема | Где | Доказательство | Как чинить | Статус |
|---|---|---|---|---|---|---|
| SEC-H-content-security-policy | high | Нет CSP | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "content-security-policy" отсутствует | Добавь Content-Security-Policy: default-src 'self'; script-src 'self' 'nonce-…' | open |
| SEC-CLICKJACK | medium | Нет защиты от clickjacking | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | нет X-Frame-Options и frame-ancestors | X-Frame-Options: DENY или frame-ancestors 'none' | open |
| SEC-CORS-STAR | low | CORS открыт для всех | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | ACAO: * | Если API с данными — ограничь origin. | open |
| SEC-H-permissions-policy | low | Нет Permissions-Policy | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "permissions-policy" отсутствует | Permissions-Policy: camera=(), microphone=(), geolocation=() | open |
| SEC-H-referrer-policy | low | Нет Referrer-Policy | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "referrer-policy" отсутствует | Referrer-Policy: strict-origin-when-cross-origin | open |
| SEC-H-x-content-type-options | low | Нет nosniff | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | header "x-content-type-options" отсутствует | X-Content-Type-Options: nosniff | open |
| SEC-INLINE | info | Инлайновые скрипты | https://dimokayt-ai.github.io/vygodnaya-nedvizhimost/ | 3 шт. | Для строгого CSP понадобятся nonce/hash. | partially fixed |

## Статусы после починки (обновлено)

| ID | Статус | Комментарий |
|---|---|---|
| SEC-SRI | **fixed** | gsap.min.js и ScrollTrigger.min.js самохостятся из `js/`, внешних скриптов на странице нет |
| SEC-INLINE | **partially fixed** | 6 → 3: вся логика вынесена в `js/waves.js` и `js/site.js`; остались import map, JSON-LD и arm-скрипт (нужен до первой отрисовки) |
| meta-CSP | **added** | `default-src 'self'; script-src 'self' 'unsafe-inline'; …` стоит в `<head>`: блокирует чужие скрипты/объекты/подгрузки, пока сайт живёт на Pages |
| SEC-H-* (CSP-заголовок, Permissions-Policy, Referrer-Policy, nosniff) | accepted (hosting) | GitHub Pages не позволяет ставить свои заголовки; закроется при переезде на хостинг с управлением заголовками (htmlkin.ru / Netlify / Cloudflare Pages) |
| SEC-CLICKJACK | accepted (hosting) | Аналогично; на демо нет чувствительных одиночных действий |
| SEC-CORS-STAR | accepted | `ACAO: *` ставит GitHub Pages для статики; приватных данных на сайте нет |

## Ручной разбор (шаг 2)

| ID | Severity | Проблема | Доказательство / влияние | Статус |
|---|---|---|---|---|
| SEC-M-secrets | info (чисто) | Секретов в коде нет | В HTML/JS/JSON-LD нет ключей и токенов; репозиторий публичный по замыслу | — |
| SEC-M-form | info | Форма никуда не пишет | `data-endpoint=""`, JS отменяет submit, фейкового успеха нет → CSRF-поверхности нет. При подключении реального приёма заявок нужен токен/лимит на бэкенде | — |
| SEC-M-links | info (чисто) | `target=_blank` не используется | Все внешние ссылки (Wikimedia, wa.me) открываются в той же вкладке | — |
| SEC-M-sourcemap | info (чисто) | Source maps не отдаются | В репозитории только site-файлы | — |
| SEC-M-hosting | medium (архитектурно) | GitHub Pages не даёт ставить свои HTTP-заголовки | Полное лечение — хостинг с управлением заголовками (htmlkin.ru / Netlify / Cloudflare Pages) | open |

## Итог

Было: high=1 medium=1 low=5 info=1. Стало: high=1 medium=1 low=4 info=1 — **SRI закрыт, инлайн-скрипты 6 → 3, добавлен meta-CSP**. Оставшиеся находки — заголовки, управляемые только на стороне хостинга; закроются при переносе на htmlkin.ru. Секретов, форм с отправкой, авторизации и загрузок файлов на сайте нет.
