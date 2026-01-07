# Nepali Calendar Integration Guide

## Overview

Hisaab uses both Gregorian and Nepali calendars seamlessly. All dates are stored in Gregorian format in the database but displayed and input in Nepali calendar in the UI.

## Nepali Fiscal Year (FY)

**Sharawan 1 to Asadh 31** (Nepali calendar)
- Month 5 (Sharawan) starts around August 17 in Gregorian calendar
- Month 12 (Asadh) ends around July 16 in Gregorian calendar

### Nepali Months
1. Baishakh (April - May)
2. Jyeshtha (May - June)
3. Ashadh (June - July)
4. Shrawan (July - August)
5. Bhadra (August - September)
6. Ashwin (September - October)
7. Kartik (October - November)
8. Mangsir (November - December)
9. Poush (December - January)
10. Magh (January - February)
11. Falgun (February - March)
12. Chaitra (March - April)

## Implementation

### Backend (Python)

```python
from nepali_datetime import nepali_datetime
from dateutil.parser import parse

# Convert Gregorian to Nepali
gregorian_date = datetime(2024, 8, 15)
nepali_date = nepali_datetime.date.from_gregorian_date(gregorian_date)
# Output: 2081-5-31

# Convert Nepali to Gregorian
nepali_date = nepali_datetime.date(2081, 5, 1)  # Sharawan 1, 2081
gregorian = nepali_date.to_gregorian_date()
# Output: 2024-08-17
```

### Database

Store dates as:
- `entry_date` (Gregorian, DATE type) - For database queries & sorting
- `entry_date_nepali` (VARCHAR(10)) - Display format "YYYY-MM-DD" in Nepali BS

Example:
```
entry_date: 2024-08-17 (Gregorian)
entry_date_nepali: 2081-05-01 (Nepali BS)
```

### Frontend (React)

```javascript
// Using nepali-datetime library
import { nepaliDate } from 'nepali-datetime';

// Gregorian to Nepali
const gregorianDate = new Date(2024, 7, 17);
const nepaliDate = nepaliDate.fromGregorian(gregorianDate);
console.log(nepaliDate.format('YYYY-MM-DD')); // 2081-05-01

// Nepali to Gregorian
const nepaliDate = nepaliDate(2081, 5, 1);
console.log(nepaliDate.toGregorian()); // 2024-08-17
```

### Nepali Date Picker (React Component)

```jsx
import NepaliDatePicker from 'nepali-datetime-picker';

function DatePickerExample() {
  const [nepaliDate, setNepaliDate] = useState('2081-05-01');
  
  return (
    <NepaliDatePicker
      value={nepaliDate}
      onChange={(date) => setNepaliDate(date)}
      format="YYYY-MM-DD"
    />
  );
}
```

## Fiscal Year Management

### Creating Fiscal Year

```python
# Backend
from api.accounts.models import FiscalYear
from nepali_datetime import nepali_datetime

fiscal_year = FiscalYear.objects.create(
    fiscal_year_code='2081-82',
    start_nepali_date='2081-05-01',  # Sharawan 1, 2081
    end_nepali_date='2082-04-30',    # Ashadh 31, 2082
    start_gregorian=date(2024, 8, 17),
    end_gregorian=date(2025, 7, 16),
)
```

### Query by Fiscal Year

```python
# Get all invoices for fiscal year 2081-82
invoices = Invoice.objects.filter(
    fiscal_year__fiscal_year_code='2081-82'
)

# Get transactions within date range
from django.db.models import Q
transactions = JournalEntry.objects.filter(
    entry_date__gte=fiscal_year.start_gregorian,
    entry_date__lte=fiscal_year.end_gregorian
)
```

## Tax Year & Compliance

### India-style Fiscal Year
Nepal follows India's convention for fiscal years:
- 5 Sharawan to 4 Ashadh (mid-August to mid-July)
- Similar to India's April 1 to March 31

### VAT Return Periods
- **Monthly VAT Return**: 1st to 30th/31st of each month
- **Quarterly VAT Return**: Every quarter (4 months)
- **Annual Settlement**: End of fiscal year

## Date Display in Reports

### Invoice Header
```
Invoice Date: 15 Sharawan 2081 (August 30, 2024)
Due Date: 30 Sharawan 2081 (September 14, 2024)
```

### Financial Reports Header
```
Profit & Loss Statement
For the Period: 1 Sharawan 2081 to 4 Ashadh 2082
(August 17, 2024 to July 16, 2025)
```

## Troubleshooting

### Common Issues

**Issue**: Nepali date conversion is off by 1 day
**Solution**: Use `nepali_datetime` library which handles edge cases. Verify the conversion table.

**Issue**: Fiscal year boundaries are incorrect
**Solution**: Always use Gregorian dates for database comparisons, Nepali dates for display only.

**Issue**: Reports showing wrong fiscal year
**Solution**: Filter by `fiscal_year_id` first, then by date range as secondary filter.

## Testing

Test cases for Nepali calendar:
```python
def test_nepali_gregorian_conversion():
    # Sharawan 1, 2081 = August 17, 2024
    nepali = nepali_datetime.date(2081, 5, 1)
    gregorian = nepali.to_gregorian_date()
    assert gregorian == date(2024, 8, 17)

def test_fiscal_year_contains_date():
    fy = FiscalYear.objects.get(fiscal_year_code='2081-82')
    assert fy.start_gregorian == date(2024, 8, 17)
    assert fy.end_gregorian == date(2025, 7, 16)
```

## Libraries Used

1. **Backend**: `nepali-datetime` (Python)
   - Installation: `pip install nepali-datetime`

2. **Frontend**: `nepali-datetime-picker` (React)
   - Installation: `npm install nepali-datetime-picker`

3. **Conversion Reference**: Published conversion tables (AD to BS)
   - Accuracywithin ±1 day

## References

- Nepal's Fiscal Calendar: https://en.wikipedia.org/wiki/Nepalese_calendar
- Nepali Datetime Library: https://pypi.org/project/nepali-datetime/
- Tax Calendar: Nepal Revenue Office guidelines
