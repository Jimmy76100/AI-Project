#!/bin/bash
set -e

echo "Updating system..."
sudo apt-get update
sudo apt-get install -y gnupg curl

echo "Installing MongoDB tools..."
curl -fsSL https://www.mongodb.org/static/pgp/server-7.0.asc | \
  sudo gpg -o /usr/share/keyrings/mongodb-server-7.0.gpg --dearmor --yes
. /etc/os-release
echo "deb [ arch=amd64,arm64 signed-by=/usr/share/keyrings/mongodb-server-7.0.gpg ] https://repo.mongodb.org/apt/ubuntu ${VERSION_CODENAME}/mongodb-org/7.0 multiverse" | \
  sudo tee /etc/apt/sources.list.d/mongodb-org-7.0.list
sudo apt-get update
sudo apt-get install -y mongodb-org

echo "Installing Python pip packages..."
pip3 install pandas scikit-learn xgboost

echo "Installing Ollama engine..."
curl -fsSL https://ollama.com/install.sh | sh

echo "Starting Ollama server in the background..."
nohup ollama serve > /tmp/ollama.log 2>&1 &
sleep 5

echo "Pulling the Llama 3.2 1B model..."
# We use 'pull' instead of 'run' to avoid getting stuck in the interactive prompt
ollama pull llama3.2:1b

echo "Starting the local MongoDB service..."
sudo mkdir -p /data/db
sudo chown -R $USER /data/db
mongod --fork --logpath /tmp/mongodb.log

echo "Running npm install in backend and frontend..."
cd backend && npm install
cd ../frontend && npm install

echo "Setup is complete!"
