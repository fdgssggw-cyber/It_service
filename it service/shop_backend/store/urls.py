from django.urls import path

from .views import ProductListView, ProductDetailView, OrderCreateView


urlpatterns = [
    path("products/", ProductListView.as_view(), name="api-products"),
    path("products/<int:pk>/", ProductDetailView.as_view(), name="api-product"),
    path("orders/", OrderCreateView.as_view(), name="api-orders"),
]

