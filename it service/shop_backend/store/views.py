from rest_framework import generics
from rest_framework.response import Response

from .models import Product, Order
from .serializers import ProductSerializer, OrderCreateSerializer, OrderSerializer


class ProductListView(generics.ListAPIView):
    queryset = Product.objects.select_related("category").all().order_by("id")
    serializer_class = ProductSerializer


class ProductDetailView(generics.RetrieveAPIView):
    queryset = Product.objects.select_related("category").all()
    serializer_class = ProductSerializer


class OrderCreateView(generics.CreateAPIView):
    queryset = Order.objects.all()
    serializer_class = OrderCreateSerializer

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        order = serializer.save()
        out = OrderSerializer(order, context={"request": request}).data
        return Response(out, status=201)

