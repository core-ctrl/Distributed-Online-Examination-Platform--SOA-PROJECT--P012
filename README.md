# Distributed Online Examination Platform

A production-grade, enterprise-ready **Online Examination Platform** architected using **Service-Oriented Architecture (SOA)** and **Spring Cloud Microservices**. The system provides resilient, horizontally scalable examination scheduling, real-time autosaving exam attempts, automated answer evaluation, score persistence, and event-driven notifications.

---

## 🏗️ Architecture & Technology Stack

- **Backend:** Java 17, Spring Boot 3.2.3, Spring Cloud 2023.0.0
- **Service Registry & Discovery:** Netflix Eureka Server
- **API Gateway:** Spring Cloud Gateway (Reactive) with Global JWT Authentication Filter
- **Inter-Service Communication:** OpenFeign declarative HTTP clients
- **Load Balancing:** Spring Cloud LoadBalancer (Client-side Round-Robin)
- **Security:** HMAC-SHA512 JWT (Access + Refresh Token rotation), BCrypt password hashing, Gateway-level RBAC, and client header sanitization
- **Database:** MongoDB (isolated collections per microservice domain)
- **API Documentation:** OpenAPI 3 / Swagger UI (`springdoc-openapi`)
- **Testing:** JUnit 5, AssertJ, Spring Boot Test (`@WebMvcTest`, `MockMvc`)
- **Frontend (Optional Client):** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS

---

## 🏛️ System Architecture

```mermaid
flowchart TD
    Client["Clients: Next.js Frontend (Port 3000) / Postman / Swagger"] -->|"HTTP / REST + JWT"| Gateway["Spring Cloud API Gateway (Port 8080)<br/>CorsWebFilter • JwtAuthenticationFilter • RBAC • Header Sanitization"]

    Gateway <-->|"Service Registry & Heartbeats"| Eureka["Netflix Eureka Server (Port 8761)<br/>@EnableEurekaServer"]

    Gateway -->|"lb://AUTH-SERVICE"| Auth["auth-service (Port 8081)"]
    Gateway -->|"lb://STUDENT-SERVICE (Round-Robin)"| Student["student-service (Ports 8082 & 8092)"]
    Gateway -->|"lb://EXAM-SERVICE (Round-Robin)"| Exam["exam-service (Ports 8083 & 8093)"]
    Gateway -->|"lb://SUBMISSION-SERVICE"| Submission["submission-service (Port 8084)"]
    Gateway -->|"lb://EVALUATION-SERVICE"| Evaluation["evaluation-service (Port 8085)"]
    Gateway -->|"lb://RESULT-SERVICE"| Result["result-service (Port 8086)"]
    Gateway -->|"lb://NOTIFICATION-SERVICE"| Notification["notification-service (Port 8087)"]

    Submission -->|"OpenFeign (EvaluationClient)"| Evaluation
    Evaluation -->|"OpenFeign (ResultClient)"| Result
    Result -->|"OpenFeign (NotificationClient)"| Notification

    Auth --> DB1[("MongoDB: users")]
    Student --> DB1
    Exam --> DB2[("MongoDB: exams, questions")]
    Submission --> DB3[("MongoDB: exam_attempts, answers")]
    Result --> DB4[("MongoDB: results")]
    Notification --> DB5[("MongoDB: notifications")]
```

---

## 🧩 Microservices Decomposition

| Microservice | Port(s) | Bounded Context & Responsibility | Storage / Protocol |
|---|---|---|---|
| **eureka-server** | `8761` | Centralized Service Registry and Dynamic Discovery | Netflix Eureka HTTP |
| **api-gateway** | `8080` | Unified API entry point, CORS filter, JWT validation, RBAC, client-side load balancing (`lb://`) | Reactive Gateway |
| **auth-service** | `8081` | User registration, authentication, JWT token issuance & validation, refresh token rotation | MongoDB (`users`) |
| **student-service** | `8082`, `8092` | Student profile management, admin registration verification and approval lifecycle | MongoDB (`users`) |
| **exam-service** | `8083`, `8093` | Exam lifecycle management, question bank CRUD, exam publishing | MongoDB (`exams`, `questions`) |
| **submission-service** | `8084` | Live student exam attempts, real-time answer autosaving, submission finalization | MongoDB (`exam_attempts`, `answers`) |
| **evaluation-service** | `8085` | Automated scoring engine comparing student answers against answer keys | OpenFeign -> Result Service |
| **result-service** | `8086` | Grade computation, scorecard persistence, published results access | MongoDB (`results`) |
| **notification-service**| `8087` | User alerts, real-time event notifications, unread count tracking | MongoDB (`notifications`) |

---

## 🔄 End-to-End Exam Submission & Evaluation Flow

```mermaid
sequenceDiagram
    actor Student
    participant GW as API Gateway (8080)
    participant Sub as submission-service (8084)
    participant Eval as evaluation-service (8085)
    participant Res as result-service (8086)
    participant Notif as notification-service (8087)

    Student->>GW: POST /api/v1/submissions/{attemptId}/submit (Bearer JWT)
    GW->>GW: Validate JWT signature & claims, verify RBAC, sanitize headers
    GW->>Sub: Forward request to instance (lb://SUBMISSION-SERVICE)
    Sub->>Eval: OpenFeign (EvaluationClient) -> Grade exam attempt
    Eval->>Res: OpenFeign (ResultClient) -> Store final score & calculated grade
    Res->>Notif: OpenFeign (NotificationClient) -> Dispatch notification
    Sub-->>GW: 200 OK (Submission confirmed)
    GW-->>Student: Response returned with X-Served-By-Port header
```

---

## 🔐 Security Architecture & Role-Based Access Control (RBAC)

1. **Cryptographic Signing:** Tokens are signed using **HMAC-SHA512** with a 512-bit private secret.
2. **Dual-Token Lifecycle:**
   - **Access Token:** Short-lived stateless bearer token containing user claims (`userId`, `role`, `collegeId`, `email`).
   - **Refresh Token:** Long-lived credential used at `/api/v1/auth/refresh` to obtain new access tokens without requiring re-authentication.
3. **Gateway-Level Access Control:**
   - Public endpoints (`/api/v1/auth/register`, `/login`, `/refresh`, `/validate`, `/swagger-ui/**`, `/v3/api-docs/**`) bypass authentication.
   - Protected endpoints require a valid `Authorization: Bearer <token>` header. Missing or invalid tokens return `401 Unauthorized`.
   - Administrative routes (e.g., student registration approvals, exam creation/modification, exam publishing) strictly enforce `ROLE_ADMIN`. Unauthorized requests return `403 Forbidden`.
4. **Header Sanitization (Anti-Spoofing):**
   - The Gateway strips any incoming client-supplied identity headers (`id`, `role`, `collegeId`, `email`) and injects verified claims extracted from the cryptographically validated JWT.

---

## ⚡ Client-Side Load Balancing

- **Spring Cloud LoadBalancer** integrates directly with Spring Cloud Gateway and OpenFeign.
- Services register instances dynamically with Eureka using `${spring.application.name}:${server.port}`.
- Replicas running concurrently (e.g., `EXAM-SERVICE` on ports `8083` and `8093`, or `STUDENT-SERVICE` on ports `8082` and `8092`) receive traffic via Round-Robin distribution.
- Microservices return an `X-Served-By-Port` response header and a `/info/instance` endpoint for transparent operational verification.

---

## 🚀 Getting Started

### Prerequisites
- **Java:** JDK 17 or higher
- **Build Tool:** Apache Maven 3.8+
- **Database:** MongoDB running locally on `localhost:27017` (or MongoDB Atlas connection string configured in environment)

### Pre-Seeded Default Accounts
On initial startup, `auth-service` automatically seeds default accounts if not already present:
- **Administrator:** `admin@soa.com` / `admin123` (`ROLE_ADMIN`)
- **Student:** `student@soa.com` / `student123` (`ROLE_STUDENT`)

---

### Running the Services

#### Option 1: Multi-Instance Launch with Load Balancing (Windows)
```cmd
cd backend
.\start-load-balanced-instances.bat
```

#### Option 2: Single-Instance Launch (Windows)
```cmd
cd backend
.\start-all-services.bat
```

#### Option 3: Manual Execution (Low Memory Profile)
```powershell
# 1. Start Eureka Server (Port 8761)
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\eureka-server\target\eureka-server-1.0.0-SNAPSHOT.jar

# 2. Start API Gateway (Port 8080)
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\api-gateway\target\api-gateway-1.0.0-SNAPSHOT.jar

# 3. Start Domain Services (Ports 8081 through 8087)
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\auth-service\target\auth-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\student-service\target\student-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\exam-service\target\exam-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\submission-service\target\submission-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\evaluation-service\target\evaluation-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\result-service\target\result-service-1.0.0-SNAPSHOT.jar
java -Xmx192m -Xms64m -XX:+UseSerialGC -jar backend\notification-service\target\notification-service-1.0.0-SNAPSHOT.jar
```

To stop all running services:
```cmd
cd backend
.\stop-all-services.bat
```

---

## 🧪 Testing & Verification

### Automated Unit & Integration Tests
The project contains comprehensive unit and web layer contract tests using **JUnit 5**, **AssertJ**, and **Spring Boot Test** (`MockMvc`):
```bash
cd backend
mvn test -pl api-gateway,auth-service
```
- `JwtAuthenticationFilterTest`: Verifies public bypass, token extraction, role enforcement (`401`/`403`), and header sanitization.
- `AuthControllerTest`: Tests web contract for login, credential validation, and token verification.
- `JwtUtilTest`: Verifies HMAC-SHA512 token generation, refresh token issuance, and expiration handling.

### Postman Test Suite
Import the provided Postman resources located in `backend/`:
1. **Collection:** `backend/SOA_Online_Examination_Platform.postman_collection.json`
2. **Environment:** `backend/SOA_Local_Environment.postman_environment.json` (select `SOA Exam Platform - Local`)

### Swagger UI
API documentation and interactive endpoint testing:
- **Auth Service:** `http://localhost:8081/swagger-ui/index.html`
