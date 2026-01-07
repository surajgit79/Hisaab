# Hisaab Deployment & Setup Guide

## Development Environment Setup

### Prerequisites

- Windows 10/11, macOS, or Linux
- Python 3.10+
- Node.js 18+
- PostgreSQL 13+
- Redis 6+
- Git

### Step 1: Clone Repository

```bash
git clone https://github.com/yourusername/hisaab.git
cd hisaab
```

### Step 2: Backend Setup (Django)

```bash
# Navigate to backend
cd backend

# Create virtual environment (Windows)
python -m venv venv
venv\Scripts\activate

# Install dependencies
pip install -r requirements.txt

# Create .env file
copy .env.example .env
# Edit .env with your database credentials

# Run migrations
python manage.py migrate

# Create superuser
python manage.py createsuperuser
# Username: admin
# Email: admin@hisaab.com
# Password: (secure password)

# Load initial data
python manage.py loaddata initial_accounts.json

# Start development server
python manage.py runserver

# Server runs on http://localhost:8000
```

### Step 3: Frontend Setup (React)

```bash
# Navigate to frontend
cd ../frontend

# Install dependencies
npm install

# Create .env file
echo "REACT_APP_API_URL=http://localhost:8000/api" > .env

# Start development server
npm start

# App runs on http://localhost:3000
```

### Step 4: Run Celery Worker (Optional, for background tasks)

```bash
# In a new terminal from backend directory
celery -A hisaab worker -l info

# Run Celery Beat for scheduled tasks
celery -A hisaab beat -l info
```

### Step 5: Access Application

- **Admin Panel**: http://localhost:8000/admin/
- **API**: http://localhost:8000/api/
- **Frontend**: http://localhost:3000/

---

## Database Setup

### PostgreSQL Installation & Configuration

#### Windows
```bash
# Download PostgreSQL from https://www.postgresql.org/download/windows/
# Run installer and remember your password

# Open PostgreSQL Command Line
psql -U postgres

# Create database
CREATE DATABASE hisaab;

# Create user
CREATE USER hisaab_user WITH PASSWORD 'secure_password';

# Grant privileges
ALTER ROLE hisaab_user SET client_encoding TO 'utf8';
ALTER ROLE hisaab_user SET default_transaction_isolation TO 'read committed';
ALTER ROLE hisaab_user SET default_transaction_deferrable TO on;
ALTER ROLE hisaab_user SET default_transaction_level TO 'read committed';
GRANT ALL PRIVILEGES ON DATABASE hisaab TO hisaab_user;

\q
```

#### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install postgresql postgresql-contrib

sudo -u postgres createdb hisaab
sudo -u postgres createuser hisaab_user

# Set password
sudo -u postgres psql
ALTER USER hisaab_user WITH PASSWORD 'secure_password';
GRANT ALL PRIVILEGES ON DATABASE hisaab TO hisaab_user;
\q
```

### Update .env
```
DB_NAME=hisaab
DB_USER=hisaab_user
DB_PASSWORD=secure_password
DB_HOST=localhost
DB_PORT=5432
```

---

## Production Deployment

### Option 1: Self-Hosted (Recommended for Nepal)

#### Hardware Requirements
- Server: Minimum 2 CPU cores, 4GB RAM, 50GB storage
- Database: PostgreSQL on same or separate server
- Cache: Redis instance
- Backup: Daily automated backups

#### Deployment Architecture

```
                    ┌─────────────────────┐
                    │   Client Browser    │
                    │  (http://domain)    │
                    └──────────┬──────────┘
                               │ HTTPS
                    ┌──────────▼──────────┐
                    │  nginx (Reverse     │
                    │  Proxy + Load       │
                    │  Balancer)          │
                    └──────────┬──────────┘
                               │
                ┌──────────────┼──────────────┐
                │              │              │
        ┌───────▼────────┐ ┌──▼───────┐ ┌──▼──────────┐
        │  Django App 1  │ │ Django   │ │ Django      │
        │  (Gunicorn)    │ │ App 2    │ │ App 3       │
        │  Port 8001     │ │ Port 8002│ │ Port 8003   │
        └────────┬───────┘ └──┬───────┘ └──┬──────────┘
                 │            │            │
        ┌────────▼────────────▼────────────▼──────┐
        │      Redis Cache Layer                  │
        │      (Session, Caching)                 │
        └────────┬─────────────────────────────────┘
                 │
        ┌────────▼──────────────────┐
        │    PostgreSQL Database    │
        │    (Master/Replica)       │
        └────────┬──────────────────┘
                 │
        ┌────────▼──────────────────┐
        │   Backup Storage (Daily)  │
        └──────────────────────────┘
```

#### Step 1: Server Preparation (Ubuntu 20.04)

```bash
# Update system
sudo apt-get update && sudo apt-get upgrade -y

# Install dependencies
sudo apt-get install -y \
    python3.10 \
    python3.10-venv \
    python3-pip \
    postgresql \
    postgresql-contrib \
    redis-server \
    nginx \
    git \
    curl \
    supervisor

# Create application user
sudo useradd -m -s /bin/bash hisaab
sudo su - hisaab
```

#### Step 2: Clone & Setup Application

```bash
cd /home/hisaab

# Clone repository
git clone https://github.com/yourusername/hisaab.git
cd hisaab/backend

# Create virtual environment
python3.10 -m venv venv
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Create .env for production
cat > .env << EOF
DEBUG=False
SECRET_KEY=your-secret-key-here-generate-random
ALLOWED_HOSTS=yourdomain.com,www.yourdomain.com
DB_NAME=hisaab_prod
DB_USER=hisaab_user
DB_PASSWORD=strong_secure_password
DB_HOST=localhost
DB_PORT=5432
REDIS_URL=redis://localhost:6379/0
EMAIL_BACKEND=django.core.mail.backends.smtp.EmailBackend
EMAIL_HOST=smtp.gmail.com
EMAIL_PORT=587
EMAIL_HOST_USER=your-email@gmail.com
EMAIL_HOST_PASSWORD=your-app-password
EOF

# Run migrations
python manage.py migrate

# Collect static files
python manage.py collectstatic --noinput

# Create superuser
python manage.py createsuperuser
```

#### Step 3: Configure Gunicorn

```bash
# Install Gunicorn
pip install gunicorn

# Test Gunicorn
gunicorn hisaab.wsgi:application --bind 0.0.0.0:8000

# Create systemd service file
sudo tee /etc/systemd/system/hisaab-gunicorn.service << EOF
[Unit]
Description=Hisaab Gunicorn Application Server
After=network.target
After=postgresql.service

[Service]
Type=notify
User=hisaab
Group=www-data
WorkingDirectory=/home/hisaab/hisaab/backend
Environment="PATH=/home/hisaab/hisaab/backend/venv/bin"
ExecStart=/home/hisaab/hisaab/backend/venv/bin/gunicorn \
    --workers 4 \
    --worker-class sync \
    --bind unix:/home/hisaab/hisaab/backend/gunicorn.sock \
    --access-logfile /var/log/hisaab/access.log \
    --error-logfile /var/log/hisaab/error.log \
    hisaab.wsgi:application

[Install]
WantedBy=multi-user.target
EOF

# Create log directory
sudo mkdir -p /var/log/hisaab
sudo chown hisaab:www-data /var/log/hisaab

# Enable & start service
sudo systemctl enable hisaab-gunicorn
sudo systemctl start hisaab-gunicorn
```

#### Step 4: Configure Nginx

```bash
# Create nginx config
sudo tee /etc/nginx/sites-available/hisaab << 'EOF'
upstream hisaab_backend {
    server unix:/home/hisaab/hisaab/backend/gunicorn.sock fail_timeout=0;
}

server {
    listen 80;
    server_name yourdomain.com www.yourdomain.com;
    
    # Redirect to HTTPS
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name yourdomain.com www.yourdomain.com;
    
    # SSL Certificates (use Let's Encrypt)
    ssl_certificate /etc/letsencrypt/live/yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/yourdomain.com/privkey.pem;
    
    # Security headers
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;
    add_header X-Frame-Options "DENY" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;
    
    client_max_body_size 20M;
    
    # Static files
    location /static/ {
        alias /home/hisaab/hisaab/backend/staticfiles/;
        expires 30d;
    }
    
    # Media files
    location /media/ {
        alias /home/hisaab/hisaab/backend/media/;
        expires 7d;
    }
    
    # API
    location /api/ {
        proxy_pass http://hisaab_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_redirect off;
    }
    
    # Admin
    location /admin/ {
        proxy_pass http://hisaab_backend;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
    
    # React app
    location / {
        try_files $uri /index.html;
        root /home/hisaab/hisaab/frontend/build;
    }
}
EOF

# Enable site
sudo ln -s /etc/nginx/sites-available/hisaab /etc/nginx/sites-enabled/
sudo rm /etc/nginx/sites-enabled/default

# Test config
sudo nginx -t

# Restart nginx
sudo systemctl restart nginx
```

#### Step 5: SSL Certificate (Let's Encrypt)

```bash
# Install Certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot certonly --standalone -d yourdomain.com -d www.yourdomain.com

# Auto-renewal
sudo systemctl enable certbot.timer
```

#### Step 6: Celery Worker & Beat

```bash
# Create systemd service for Celery worker
sudo tee /etc/systemd/system/hisaab-celery.service << EOF
[Unit]
Description=Hisaab Celery Worker
After=network.target

[Service]
User=hisaab
Group=www-data
WorkingDirectory=/home/hisaab/hisaab/backend
Environment="PATH=/home/hisaab/hisaab/backend/venv/bin"
ExecStart=/home/hisaab/hisaab/backend/venv/bin/celery -A hisaab worker -l info

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable hisaab-celery
sudo systemctl start hisaab-celery

# Create systemd service for Celery Beat
sudo tee /etc/systemd/system/hisaab-celery-beat.service << EOF
[Unit]
Description=Hisaab Celery Beat
After=network.target

[Service]
User=hisaab
Group=www-data
WorkingDirectory=/home/hisaab/hisaab/backend
Environment="PATH=/home/hisaab/hisaab/backend/venv/bin"
ExecStart=/home/hisaab/hisaab/backend/venv/bin/celery -A hisaab beat -l info

[Install]
WantedBy=multi-user.target
EOF

sudo systemctl enable hisaab-celery-beat
sudo systemctl start hisaab-celery-beat
```

#### Step 7: Database Backup Strategy

```bash
# Create backup script
sudo tee /home/hisaab/backup_database.sh << 'EOF'
#!/bin/bash

BACKUP_DIR="/home/hisaab/backups"
DATE=$(date +%Y%m%d_%H%M%S)
DB_NAME="hisaab_prod"

mkdir -p $BACKUP_DIR

# Create database dump
pg_dump -U hisaab_user $DB_NAME | gzip > $BACKUP_DIR/hisaab_$DATE.sql.gz

# Keep only last 30 days of backups
find $BACKUP_DIR -name "hisaab_*.sql.gz" -mtime +30 -delete

echo "Backup completed: hisaab_$DATE.sql.gz"
EOF

chmod +x /home/hisaab/backup_database.sh

# Schedule daily backup
echo "0 2 * * * /home/hisaab/backup_database.sh" | sudo crontab -
```

---

### Option 2: Docker Deployment

#### docker-compose.yml

```yaml
version: '3.8'

services:
  db:
    image: postgres:13-alpine
    environment:
      POSTGRES_DB: hisaab
      POSTGRES_USER: hisaab_user
      POSTGRES_PASSWORD: secure_password
    volumes:
      - postgres_data:/var/lib/postgresql/data
    ports:
      - "5432:5432"

  redis:
    image: redis:6-alpine
    ports:
      - "6379:6379"

  backend:
    build: ./backend
    command: >
      sh -c "python manage.py migrate &&
             python manage.py collectstatic --noinput &&
             gunicorn hisaab.wsgi:application --bind 0.0.0.0:8000"
    ports:
      - "8000:8000"
    environment:
      - DEBUG=False
      - DATABASE_URL=postgresql://hisaab_user:secure_password@db:5432/hisaab
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis
    volumes:
      - ./backend/static:/app/static
      - ./backend/media:/app/media

  celery:
    build: ./backend
    command: celery -A hisaab worker -l info
    environment:
      - DATABASE_URL=postgresql://hisaab_user:secure_password@db:5432/hisaab
      - REDIS_URL=redis://redis:6379/0
    depends_on:
      - db
      - redis

  frontend:
    build: ./frontend
    ports:
      - "3000:3000"
    environment:
      - REACT_APP_API_URL=http://localhost:8000/api
    depends_on:
      - backend

  nginx:
    image: nginx:alpine
    ports:
      - "80:80"
      - "443:443"
    volumes:
      - ./nginx.conf:/etc/nginx/nginx.conf
      - ./ssl:/etc/nginx/ssl
    depends_on:
      - backend
      - frontend

volumes:
  postgres_data:
```

#### Deploy with Docker

```bash
# Build and start containers
docker-compose build
docker-compose up -d

# Run migrations
docker-compose exec backend python manage.py migrate

# Create superuser
docker-compose exec backend python manage.py createsuperuser
```

---

## Monitoring & Maintenance

### System Health Checks

```bash
# Check Gunicorn
systemctl status hisaab-gunicorn

# Check Celery
systemctl status hisaab-celery

# Check Redis
redis-cli ping

# Check PostgreSQL
sudo -u postgres psql -d hisaab -c "SELECT version();"
```

### Log Monitoring

```bash
# Django logs
tail -f /var/log/hisaab/error.log

# Celery logs
journalctl -u hisaab-celery -f

# Nginx logs
tail -f /var/log/nginx/error.log
```

### Database Maintenance

```bash
# Vacuum and analyze
sudo -u postgres vacuumdb -U hisaab_user hisaab_prod
sudo -u postgres analyzedb -U hisaab_user hisaab_prod

# Backup
pg_dump -U hisaab_user hisaab_prod > backup.sql
```

---

## Updates & Maintenance

```bash
# Pull latest changes
cd /home/hisaab/hisaab
git pull origin main

# Install new dependencies
cd backend
source venv/bin/activate
pip install -r requirements.txt

# Run migrations
python manage.py migrate

# Restart services
sudo systemctl restart hisaab-gunicorn
sudo systemctl restart hisaab-celery

# Clear cache
python manage.py shell
>>> from django.core.cache import cache
>>> cache.clear()
```

---

## Performance Tuning

### PostgreSQL Optimization

```sql
-- Increase shared buffers (for 4GB RAM server)
shared_buffers = 1GB

-- Effective cache size
effective_cache_size = 3GB

-- Work memory per operation
work_mem = 256MB

-- Maintenance work memory
maintenance_work_mem = 256MB

-- Synchronous commits (less safe but faster)
synchronous_commit = off
```

### Django Optimization

- Enable caching with Redis
- Use select_related() and prefetch_related() in queries
- Implement database query optimization
- Use CDN for static files

---

## Troubleshooting

### 502 Bad Gateway Error
- Check Gunicorn: `systemctl status hisaab-gunicorn`
- Check socket permissions: `ls -la /home/hisaab/hisaab/backend/gunicorn.sock`
- Check logs: `tail -f /var/log/hisaab/error.log`

### Database Connection Error
- Check PostgreSQL: `systemctl status postgresql`
- Verify .env credentials
- Check network connectivity: `psql -h localhost -U hisaab_user -d hisaab`

### Celery Tasks Not Processing
- Check Redis: `redis-cli ping`
- Check Celery worker: `systemctl status hisaab-celery`
- View task queue: `celery -A hisaab inspect active`

---

## References

- Django Deployment: https://docs.djangoproject.com/en/stable/howto/deployment/
- Gunicorn: https://gunicorn.org/
- Nginx: https://nginx.org/
- PostgreSQL: https://www.postgresql.org/docs/
- Celery: https://docs.celeryproject.org/

