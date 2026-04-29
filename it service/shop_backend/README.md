# Django магазин (API + Admin)

## Установка

Из папки `shop_backend`:

```bash
python -m venv .venv
```

Windows PowerShell:

```bash
.\.venv\Scripts\Activate.ps1
```

```bash
pip install -r requirements.txt
```

## Миграции и запуск

```bash
python manage.py migrate
python manage.py createsuperuser
python manage.py seed
python manage.py runserver 0.0.0.0:8000
```

Админка: `http://127.0.0.1:8000/admin/`

## API

- `GET /api/products/`
- `GET /api/products/{id}/`
- `POST /api/orders/`

### Пример заказа

```json
{
  "name": "Айбек",
  "phone": "+996700000000",
  "address": "Нарын, ...",
  "items": [
    { "product": 1, "quantity": 2 },
    { "product": 3, "quantity": 1 }
  ]
}
```

## Важно для фронтенда

В `script.js` API по умолчанию: `http://127.0.0.1:8000`.

Если бекенд на другом домене/порту — можно задать перед подключением `script.js`:

```html
<script>
  window.NX_API_BASE = "https://your-domain.com";
</script>
```

