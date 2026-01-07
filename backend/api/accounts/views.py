from rest_framework.viewsets import ModelViewSet
from rest_framework.permissions import IsAuthenticated
from rest_framework.serializers import ModelSerializer
from .models import Account, JournalEntry, JournalEntryLine

class AccountSerializer(ModelSerializer):
    class Meta:
        model = Account
        fields = ['id', 'code', 'name', 'type', 'description']

class JournalEntryLineSerializer(ModelSerializer):
    class Meta:
        model = JournalEntryLine
        fields = ['id', 'account', 'debit', 'credit']

class JournalEntrySerializer(ModelSerializer):
    lines = JournalEntryLineSerializer(many=True, read_only=True)

    class Meta:
        model = JournalEntry
        fields = ['id', 'entry_date', 'reference_no', 'description', 'status', 'lines']

class AccountViewSet(ModelViewSet):
    queryset = Account.objects.all()
    serializer_class = AccountSerializer
    permission_classes = [IsAuthenticated]

class JournalEntryViewSet(ModelViewSet):
    queryset = JournalEntry.objects.all()
    serializer_class = JournalEntrySerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        # Accountants and Admins can see all, others can only see their entries
        user = self.request.user
        if user.role in ['admin', 'accountant']:
            return JournalEntry.objects.all()
        return JournalEntry.objects.filter(created_by=user)
