# DoctorSaaS Backend Deployment Script
# Place your key and configure EC2 parameters before running.
$KEY_PATH = if ($env:KEY_PATH) { $env:KEY_PATH } else { "your-key.pem" }
$EC2_USER = if ($env:EC2_USER) { $env:EC2_USER } else { "ubuntu" }
$EC2_IP = if ($env:EC2_IP) { $env:EC2_IP } else { "your-ec2-ip" }

Write-Host "Building backend locally to avoid EC2 OOM errors..." -ForegroundColor Cyan
cd backend
npm install
npm run build
cd ..

Write-Host "Zipping backend files (ignoring node_modules)..." -ForegroundColor Cyan
tar.exe -a -c -f backend.zip --exclude=backend/node_modules --exclude=backend/.git backend
Write-Host "Transferring zip to EC2 server..." -ForegroundColor Cyan
scp -i $KEY_PATH -o StrictHostKeyChecking=no backend.zip "${EC2_USER}@${EC2_IP}:~"
scp -i $KEY_PATH -o StrictHostKeyChecking=no backend.env "${EC2_USER}@${EC2_IP}:~/backend.env"

Write-Host "Connecting to EC2 and restarting the Docker container..." -ForegroundColor Cyan
ssh -i $KEY_PATH -o StrictHostKeyChecking=no "${EC2_USER}@${EC2_IP}" "unzip -o backend.zip && cd backend && mv ../backend.env .env && sudo docker build -t doctorsaas-backend . && sudo docker stop doctorsaas-backend || true; sudo docker rm doctorsaas-backend || true; sudo docker run -d --name doctorsaas-backend --restart unless-stopped -p 3001:3001 --env-file .env doctorsaas-backend && sleep 5 && sudo docker exec doctorsaas-backend npx prisma db push --accept-data-loss"

Write-Host "Deployment Complete!" -ForegroundColor Green
