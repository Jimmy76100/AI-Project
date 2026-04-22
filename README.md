# Insurance Fraud Detection Application

[![Open in GitHub Codespaces](https://github.com/codespaces/badge.svg)](https://codespaces.new/)

Welcome to the Insurance Fraud Detection App! This project features a full-stack architecture with a Node.js backend, a React frontend, a Python-based ML prediction pipeline, and a local Ollama AI chatbot for evaluating insurance claims.

## Quick Start via GitHub Codespaces

This repository is fully configured for a seamless, one-click cloud deployment using GitHub Codespaces. The Codespace will automatically install Node.js, Python, MongoDB, and Ollama, and pull the required AI model (`llama3.2:1b`).

### Instructions

1. Click the **Open in GitHub Codespaces** button above.
2. Wait for the Codespace to fully load. The initial setup script will run automatically to install all dependencies and start the local MongoDB and Ollama services.
3. Once the Codespace loads, open two terminals.
4. **In Terminal 1**, run the backend:
   ```bash
   cd backend
   npm run dev
   ```
5. **In Terminal 2**, run the frontend:
   ```bash
   cd frontend
   npm run dev
   ```

## Cloud Database Migration (Optional)

If you prefer to host your database externally instead of the local instance, open `backend/server.js` and follow the commented instructions to replace the local connection string with your MongoDB Atlas URI.
