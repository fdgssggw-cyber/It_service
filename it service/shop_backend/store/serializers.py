from rest_framework import serializers

from .models import Category, Product, Order, OrderItem


class ProductSerializer(serializers.ModelSerializer):
    category = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ["id", "name", "description", "price", "image", "category", "brand"]

    def get_category(self, obj: Product):
        return obj.category.name if obj.category else None


class OrderItemCreateSerializer(serializers.Serializer):
    product = serializers.IntegerField()
    quantity = serializers.IntegerField(min_value=1)


class OrderCreateSerializer(serializers.ModelSerializer):
    items = OrderItemCreateSerializer(many=True)

    class Meta:
        model = Order
        fields = ["id", "name", "phone", "address", "created_at", "items"]
        read_only_fields = ["id", "created_at"]

    def create(self, validated_data):
        items_data = validated_data.pop("items", [])
        order = Order.objects.create(**validated_data)
        for item in items_data:
            OrderItem.objects.create(order=order, product_id=item["product"], quantity=item["quantity"])
        return order


class OrderSerializer(serializers.ModelSerializer):
    items = serializers.SerializerMethodField()

    class Meta:
        model = Order
        fields = ["id", "name", "phone", "address", "created_at", "items"]

    def get_items(self, obj: Order):
        return [
            {"product": it.product_id, "name": it.product.name, "price": str(it.product.price), "quantity": it.quantity}
            for it in obj.items.select_related("product").all()
        ]

