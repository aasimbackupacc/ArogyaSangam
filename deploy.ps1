# DoctorSaaS Backend Deployment Script
# Run this script to package your latest code and deploy it to AWS EC2.

Write-Host "Building backend locally to avoid EC2 OOM errors..." -ForegroundColor Cyan
cd backend
npm install
npm run build
cd ..

Write-Host "Zipping backend files (ignoring node_modules)..." -ForegroundColor Cyan
tar.exe -a -c -f backend.zip --exclude=backend/node_modules --exclude=backend/.git backend
Write-Host "Transferring zip to EC2 server..." -ForegroundColor Cyan
scp -i doctorsaas-key.pem -o StrictHostKeyChecking=no backend.zip ubuntu@52.66.159.56:~
scp -i doctorsaas-key.pem -o StrictHostKeyChecking=no backend.env ubuntu@52.66.159.56:~/backend.env

Write-Host "Connecting to EC2 and restarting the Docker container..." -ForegroundColor Cyan
ssh -i doctorsaas-key.pem -o StrictHostKeyChecking=no ubuntu@52.66.159.56 "unzip -o backend.zip && cd backend && mv ../backend.env .env && sudo docker build -t doctorsaas-backend . && sudo docker stop doctorsaas-backend || true; sudo docker rm doctorsaas-backend || true; sudo docker run -d --name doctorsaas-backend --restart unless-stopped -p 3001:3001 --env-file .env doctorsaas-backend && sleep 5 && sudo docker exec doctorsaas-backend npx prisma db push --accept-data-loss"

Write-Host "Deployment Complete!" -ForegroundColor Green
