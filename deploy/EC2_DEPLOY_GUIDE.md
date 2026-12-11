# EC2 Production Deployment Guide (Backend + PostgreSQL on EC2, Frontend on Vercel)

## 1. EC2 Instance Launch karein (AWS Console)
- **OS:** Ubuntu Server 24.04 LTS (ya 22.04 LTS)
- **Instance Type:** `t3.small` (2 GB RAM) ya `t3.medium` (4 GB RAM) — `t2.micro` avoid karein
- **Storage:** `20 GB` gp3
- **Security Group Inbound Rules:**
  - `22` (SSH) -> Apna IP
  - `80` (HTTP) -> `0.0.0.0/0`
  - `443` (HTTPS) -> `0.0.0.0/0`
  - *(Port `5432` aur `3001` public mat kholiyega)*

## 2. EC2 par Clone & One-Command Bootstrap
SSH se connect karke run karein:

```bash
git clone https://github.com/aasimbackupacc/ArogyaSangam.git doctor-saas
cd doctor-saas
chmod +x deploy/*.sh
./deploy/ec2-setup.sh
newgrp docker
```

## 3. Environment File Set karein
```bash
cp deploy/ec2.env.example deploy/.env.ec2
openssl rand -hex 32   # Iska output JWT_SECRET mein paste karein
nano deploy/.env.ec2
```
`deploy/.env.ec2` mein `POSTGRES_PASSWORD`, `DATABASE_URL` (same password), `JWT_SECRET`, aur `FRONTEND_URL=https://yourdomain.com` set karein.

## 4. One-Command Deploy (Backend + PostgreSQL + Prisma + Super Admin)
```bash
./deploy/ec2-deploy.sh
```
*(Future code updates ke liye sirf `git pull && ./deploy/ec2-deploy.sh` chalana hoga.)*

## 5. Domain, Nginx aur SSL (HTTPS)
Apne DNS mein `api.yourdomain.com` ka **A Record** EC2 ke Public IP par point karein, phir:

```bash
sudo cp deploy/nginx/api.conf /etc/nginx/sites-available/doctorsaas-api
sudo nano /etc/nginx/sites-available/doctorsaas-api   # api.yourdomain.com replace karein
sudo ln -s /etc/nginx/sites-available/doctorsaas-api /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
sudo certbot --nginx -d api.yourdomain.com
```

## 6. Frontend Deploy karein (Vercel)
1. Vercel par repo import karein aur **Root Directory** = `frontend` select karein.
2. Environment Variable add karein:
   - `NEXT_PUBLIC_API_URL=https://api.yourdomain.com`
3. Deploy karein aur `yourdomain.com` connect karein.

## 7. Daily Automatic DB Backup (Cron)
```bash
crontab -e
```
Ye line add karein (roz raat 2:00 AM par backup):
```cron
0 2 * * * /home/ubuntu/doctor-saas/deploy/backup_db.sh >> /home/ubuntu/db_backups/backup.log 2>&1
```
