#!/bin/bash
set -euo pipefail

echo "=== DoctorSaaS EC2 Server Bootstrap ==="
sudo apt update && sudo apt upgrade -y

# Create 2GB swap if not present (prevents OOM on t3.small)
if [ ! -f /swapfile ]; then
  echo "Creating 2GB swapfile..."
  sudo fallocate -l 2G /swapfile
  sudo chmod 600 /swapfile
  sudo mkswap /swapfile
  sudo swapon /swapfile
  echo '/swapfile none swap sw 0 0' | sudo tee -a /etc/fstab
fi

# Install Nginx, Certbot, Git
sudo apt install -y ca-certificates curl gnupg nginx certbot python3-certbot-nginx git

# Install Docker if missing
if ! command -v docker >/dev/null 2>&1; then
  echo "Installing Docker..."
  curl -fsSL https://get.docker.com | sudo sh
  sudo usermod -aG docker "$USER"
fi

mkdir -p "${HOME}/db_backups"
echo "=== Bootstrap complete! Re-login or run 'newgrp docker' before deploying. ==="
