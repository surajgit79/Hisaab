from django.urls import path, include
from rest_framework.routers import DefaultRouter
from . import views

router = DefaultRouter()
router.register(r'accounts', views.AccountViewSet, basename='account')
router.register(r'journal-entries', views.JournalEntryViewSet, basename='journal_entry')

urlpatterns = [
    path('', include(router.urls)),
]
