"""
Django URL Configuration for Hisaab
"""
from django.contrib import admin
from django.urls import path, include
from django.conf import settings
from django.conf.urls.static import static
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/auth/token/', TokenObtainPairView.as_view(), name='token_obtain_pair'),
    path('api/auth/token/refresh/', TokenRefreshView.as_view(), name='token_refresh'),
    
    # API Routes
    path('api/users/', include('api.users.urls')),
    path('api/accounts/', include('api.accounts.urls')),
    path('api/invoicing/', include('api.invoicing.urls')),
    path('api/payments/', include('api.payments.urls')),
    path('api/inventory/', include('api.inventory.urls')),
    path('api/tax/', include('api.tax.urls')),
    path('api/reports/', include('api.reports.urls')),
    path('api/notifications/', include('api.notifications.urls')),
    path('api/audit/', include('api.audit.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
    urlpatterns += static(settings.STATIC_URL, document_root=settings.STATIC_ROOT)
