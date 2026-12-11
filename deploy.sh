#!/bin/bash

# DoctorSaaS Backend Deployment Script (Bash Version)
# Run this script to package your latest code and deploy it to AWS EC2.

set -e # Exit on any error

KEY_PATH="${KEY_PATH:-your-key.pem}"
EC2_USER="${EC2_USER:-ubuntu}"
EC2_IP="${EC2_IP:-your-ec2-ip}"

if [ ! -f "$KEY_PATH" ]; then
  echo "Error: $KEY_PATH not found in the current directory."
  echo "Please place your AWS PEM key in this folder or update KEY_PATH in this script."
  exit 1
fi

echo -e "\033[0;36mBuilding backend locally to avoid EC2 OOM errors...\033[0m"
cd backend
npm install
npm run build
cd ..

echo -e "\033[0;36mZipping backend files (ignoring node_modules)...\033[0m"
# Using zip for mac/linux compatibility
zip -r backend.zip backend -x "backend/node_modules/*" "backend/.git/*" "backend/dist/*"

echo -e "\033[0;36mTransferring zip and env to EC2 server...\033[0m"
scp -i "$KEY_PATH" -o StrictHostKeyChecking=no backend.zip $EC2_USER@$EC2_IP:~
# Copying backend/.env to the server as backend.env
scp -i "$KEY_PATH" -o StrictHostKeyChecking=no backend/.env $EC2_USER@$EC2_IP:~/backend.env

echo -e "\033[0;36mConnecting to EC2 and restarting the Docker container...\033[0m"
ssh -i "$KEY_PATH" -o StrictHostKeyChecking=no $EC2_USER@$EC2_IP << EOF
  unzip -o backend.zip
  cd backend
  mv ../backend.env .env
  sudo docker build -t doctorsaas-backend .
  sudo docker stop doctorsaas-backend || true
  sudo docker rm doctorsaas-backend || true
  sudo docker run -d --name doctorsaas-backend --restart unless-stopped -p 3001:3001 --env-file .env doctorsaas-backend
  sleep 5
  sudo docker exec doctorsaas-backend npx prisma db push --accept-data-loss
EOF

echo -e "\033[0;32mDeployment Complete!\033[0m"
