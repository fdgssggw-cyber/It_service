# Айти‑Техно Сервис — сайт сервисного центра

## Что внутри

- **Frontend**: `index.html`, `style.css`, `script.js`, переводы `i18n/ru.json`, `i18n/kg.json`, `i18n/en.json`
- **PHP заявки**:
  - `print_order.php` → сохраняет заказы печати в `data/print_orders.ndjson` и файлы в `uploads/`
  - `repair_order.php` → сохраняет заявки на ремонт в `data/repair_orders.ndjson`
  - `admin.php` → просмотр заявок
- **Django магазин + API**: папка `shop_backend/`

## Как запустить Frontend

Просто откройте `index.html` в браузере.

> Для корректной загрузки переводов (`fetch("./i18n/...")`) лучше открыть через локальный сервер (а не `file://`).

Пример (Python):

```bash
python -m http.server 5500
```

Потом откройте `http://127.0.0.1:5500/`.

## PHP (печать/ремонт)

PHP-скрипты работают только через веб‑сервер с PHP (Apache/Nginx + PHP, OpenServer, Denwer и т.п.).

- Форма печати отправляет на `print_order.php`
- Форма ремонта отправляет на `repair_order.php`
- Админка заявок: `admin.php`

## Django магазин + API

Инструкции — в `shop_backend/README.md`.

