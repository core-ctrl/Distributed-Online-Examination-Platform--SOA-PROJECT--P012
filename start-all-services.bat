@echo off
title SOA Microservices Launcher
echo ===================================================
echo   SOA Online Examination Platform - Service Launcher
echo ===================================================

echo [1/9] Starting Eureka Server (Port 8761)...
start "Eureka Server [8761]" cmd /k "cd eureka-server && mvn spring-boot:run"

echo Waiting 12 seconds for Eureka Server to initialize...
timeout /t 12 /nobreak >nul

echo [2/9] Starting API Gateway (Port 8080)...
start "API Gateway [8080]" cmd /k "cd api-gateway && mvn spring-boot:run"

echo [3/9] Starting Auth Service (Port 8081)...
start "Auth Service [8081]" cmd /k "cd auth-service && mvn spring-boot:run"

echo [4/9] Starting Student Service (Port 8082)...
start "Student Service [8082]" cmd /k "cd student-service && mvn spring-boot:run"

echo [5/9] Starting Exam Service (Port 8083)...
start "Exam Service [8083]" cmd /k "cd exam-service && mvn spring-boot:run"

echo [6/9] Starting Submission Service (Port 8084)...
start "Submission Service [8084]" cmd /k "cd submission-service && mvn spring-boot:run"

echo [7/9] Starting Evaluation Service (Port 8085)...
start "Evaluation Service [8085]" cmd /k "cd evaluation-service && mvn spring-boot:run"

echo [8/9] Starting Result Service (Port 8086)...
start "Result Service [8086]" cmd /k "cd result-service && mvn spring-boot:run"

echo [9/9] Starting Notification Service (Port 8087)...
start "Notification Service [8087]" cmd /k "cd notification-service && mvn spring-boot:run"

echo.
echo [Optional Frontend] Starting Next.js Frontend (Port 3000)...
if exist frontend (
    start "Next.js Frontend [3000]" cmd /k "cd frontend && npm run dev"
)

echo.
echo ===================================================
echo  All 9 Backend Microservices & Frontend Launched!
echo  - Eureka Dashboard: http://localhost:8761
echo  - API Gateway:      http://localhost:8080
echo  - Next.js Frontend: http://localhost:3000
echo  - Ready for Postman Testing!
echo ===================================================
pause
