@echo off
title SOA Microservices Launcher (with Load Balancing Demonstration)
echo ===================================================================
echo   SOA Online Examination Platform - Multi-Instance Load Balancer
echo ===================================================================

echo [1/11] Starting Eureka Server (Port 8761)...
start "Eureka Server [8761]" cmd /k "cd eureka-server && mvn spring-boot:run"

echo Waiting 12 seconds for Eureka Server to initialize...
timeout /t 12 /nobreak >nul

echo [2/11] Starting API Gateway with Spring Cloud LoadBalancer (Port 8080)...
start "API Gateway [8080]" cmd /k "cd api-gateway && mvn spring-boot:run"

echo [3/11] Starting Auth Service (Port 8081)...
start "Auth Service [8081]" cmd /k "cd auth-service && mvn spring-boot:run"

echo [4/11] Starting Student Service - Instance 1 (Port 8082)...
start "Student Service [8082 - Inst 1]" cmd /k "cd student-service && mvn spring-boot:run"

echo [5/11] Starting Student Service - Instance 2 [LOAD BALANCED] (Port 8092)...
start "Student Service [8092 - Inst 2]" cmd /k "cd student-service && mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8092"

echo [6/11] Starting Exam Service - Instance 1 (Port 8083)...
start "Exam Service [8083 - Inst 1]" cmd /k "cd exam-service && mvn spring-boot:run"

echo [7/11] Starting Exam Service - Instance 2 [LOAD BALANCED] (Port 8093)...
start "Exam Service [8093 - Inst 2]" cmd /k "cd exam-service && mvn spring-boot:run -Dspring-boot.run.arguments=--server.port=8093"

echo [8/11] Starting Submission Service (Port 8084)...
start "Submission Service [8084]" cmd /k "cd submission-service && mvn spring-boot:run"

echo [9/11] Starting Evaluation Service (Port 8085)...
start "Evaluation Service [8085]" cmd /k "cd evaluation-service && mvn spring-boot:run"

echo [10/11] Starting Result Service (Port 8086)...
start "Result Service [8086]" cmd /k "cd result-service && mvn spring-boot:run"

echo [11/11] Starting Notification Service (Port 8087)...
start "Notification Service [8087]" cmd /k "cd notification-service && mvn spring-boot:run"

echo.
echo ===================================================================
echo  All Services & Load Balanced Replicas Launched!
echo  - Eureka Dashboard: http://localhost:8761 (Check EXAM-SERVICE and STUDENT-SERVICE multi-instances)
echo  - API Gateway:      http://localhost:8080
echo.
echo  LOAD BALANCING VERIFICATION:
echo  Send requests to:
echo    GET http://localhost:8080/api/v1/exams/info/instance
echo    GET http://localhost:8080/api/v1/students/info/instance
echo  Check header 'X-Served-By-Port' alternating between 8083 and 8093!
echo ===================================================================
pause
