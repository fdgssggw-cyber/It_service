from django.core.management.base import BaseCommand

from store.models import Category, Product


class Command(BaseCommand):
    help = "Seed demo categories/products (with real image URLs)."

    def handle(self, *args, **options):
        cats = {
            "мыши": Category.objects.get_or_create(name="мыши")[0],
            "клавиатуры": Category.objects.get_or_create(name="клавиатуры")[0],
            "кабели": Category.objects.get_or_create(name="кабели")[0],
            "накопители": Category.objects.get_or_create(name="накопители")[0],
        }

        demo = [
            {
                "name": "Мышь Wireless Pro",
                "description": "Тихий клик, точный сенсор, премиальный корпус.",
                "price": "1290",
                "image": "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=1600&q=80",
                "category": cats["мыши"],
                "brand": "NX",
            },
            {
                "name": "Клавиатура Mechanical",
                "description": "Надёжные свитчи, RGB подсветка, алюминиевая панель.",
                "price": "3990",
                "image": "https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=1600&q=80",
                "category": cats["клавиатуры"],
                "brand": "NX",
            },
            {
                "name": "HDMI 2.1 кабель",
                "description": "8K/60Hz, плотное экранирование, усиленные коннекторы.",
                "price": "790",
                "image": "https://images.unsplash.com/photo-1580600586923-4c3b30b3b6c1?auto=format&fit=crop&w=1600&q=80",
                "category": cats["кабели"],
                "brand": "NX",
            },
            {
                "name": "Флешка 64GB",
                "description": "USB 3.2, компактная, быстрая запись.",
                "price": "990",
                "image": "https://images.unsplash.com/photo-1612810806695-30f7d1b82a34?auto=format&fit=crop&w=1600&q=80",
                "category": cats["накопители"],
                "brand": "NX",
            },
        ]

        created = 0
        for p in demo:
            obj, was_created = Product.objects.get_or_create(name=p["name"], defaults=p)
            if was_created:
                created += 1
        self.stdout.write(self.style.SUCCESS(f"Seed complete. Created products: {created}"))

