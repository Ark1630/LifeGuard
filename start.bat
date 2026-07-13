@echo off
title LifeGuard AI Launcher
echo ==========================================================
echo   LifeGuard AI MDS ICU Monitoring ^& Prediction System
echo ==========================================================
echo.
echo Starting Express Backend Server (Port 5000)...
start "LifeGuard AI - Backend" cmd /k "cd server && ..\.node\node.exe server.js"

echo Starting Vite Frontend Client (Port 3000)...
start "LifeGuard AI - Frontend" cmd /k "cd client && ..\.node\npm.cmd run dev"

echo.
echo ==========================================================
echo  Servers are starting in separate terminal windows!
echo  - Frontend Dev Server: http://localhost:3000/
echo  - Backend API Server:  http://localhost:5000/
echo.
echo  Please KEEP the terminal windows open while using the app.
echo ==========================================================
echo.
pause
