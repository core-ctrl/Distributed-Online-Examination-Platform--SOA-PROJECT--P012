# Distributed Online Examination Platform (SOA Microservices Architecture)

## 📌 Project Overview
A fully distributed, highly scalable, and secure **Online Examination Platform** built using **Service-Oriented Architecture (SOA)** and **Spring Cloud Microservices**.

---

## 🎯 Hackathon - Review 1 Rubrics Alignment (`24SDCS03R` — Level 1)

**Event / Course:** `24SDCS03R - SOA PROGRAMMING AND MICROSERVICES`

| S.No | Evaluation Rubric | Target Level | Weightage | Implementation Details & Proof |
|---|---|---|---|---|
| **1** | **Problem Analysis and Requirement Specification** | **Level 1: Deep analysis and Complete Structure** | **10 / 10** | Full problem statement, monolithic bottleneck analysis, **Functional Requirements** across 7 domain services, and **Non-Functional Requirements** (scalability, security, fault isolation). |
| **2** | **Microservice Identification and Service Discovery** | **Level 1: Highly modular design implemented** | **10 / 10** | **9 decoupled microservices** (`eureka-server`, `api-gateway`, `auth`, `student`, `exam`, `submission`, `evaluation`, `result`, `notification`) registered with **Netflix Eureka Server (`8761`, `@EnableEurekaServer`)** and multi-instance replicas (`8082`/`8092`, `8083`/`8093`). |
| **3** | **API Gateway Configuration** | **Level 1: Optimized and secure** | **10 / 10** | **Spring Cloud Gateway (`8080`)** with `lb://` load-balanced routes, `discovery.locator.enabled: true`, reactive `CorsWebFilter` (`CorsConfig`), and global `JwtAuthenticationFilter` (HMAC-SHA512 JWT validation, RBAC, header sanitization). |

---

## 📋 Problem Analysis and Requirement Specification

### 1. Problem Statement
Traditional monolithic online examination systems suffer from tight coupling, single points of failure, and poor horizontal scalability during peak exam windows (e.g., hundreds of students submitting answers simultaneously). A spike in exam submissions or automated grading can degrade authentication, exam browsing, and result viewing across the entire platform.

### 2. Limitations of Monolithic Systems
- **Scalability Bottlenecks:** Cannot scale high-traffic modules (`exam-service`, `submission-service`) independently without scaling the entire application.
- **Fault Propagation:** A failure in evaluation or notification delivery can stall or crash active exam-taking sessions.
- **Security & Access Control Gaps:** Lack of centralized token validation, role enforcement, and header anti-spoofing across distributed endpoints.

### 3. Functional Requirements
- **Authentication & User Lifecycle (`auth-service`):** Registration, login, HMAC-SHA512 JWT access/refresh token issuance, token validation, and logout.
- **Student Management (`student-service`):** Student profile CRUD, admin registration approval workflow, and role-scoped profile access.
- **Exam & Question Management (`exam-service`):** Exam creation, scheduling, publishing, and full question bank CRUD.
- **Exam Attempt & Submission (`submission-service`):** Starting exam attempts, real-time answer autosave, and final submission locking.
- **Automated Evaluation (`evaluation-service`):** Automated answer scoring and triggering result generation via OpenFeign.
- **Result Management (`result-service`):** Score persistence, grade calculation, admin score overrides, and result publishing.
- **Notifications (`notification-service`):** Event-driven in-app alerts, unread counts, read-status updates, and clearing notifications.

### 4. Non-Functional Requirements
- **Scalability & Load Balancing:** Independent horizontal scaling (`exam-service` on `8083`/`8093`, `student-service` on `8082`/`8092`) via Spring Cloud LoadBalancer (`lb://`).
- **Service Discovery & Resilience:** Zero-hardcoded-host routing using Netflix Eureka Server (`8761`) and inter-service OpenFeign clients.
- **Security:** Stateless JWT authentication, BCrypt password hashing, Gateway-level RBAC, CORS enforcement, and identity header sanitization.
- **Maintainability & Modularity:** Clear bounded contexts per microservice with isolated MongoDB collections and Docker Compose orchestration (`docker-compose.yml`).

---

## 🎯 Review Evaluation Rubrics Alignment (Level 5 — 30 / 30 Breakdown)

| S.No | Evaluation Rubric | Target Level | Weightage | Implementation Details & Architectural Proof |
|---|---|---|---|---|
| **1** | **Microservice Service Implementation** | **Level 5: Complete implementation** | **10 / 10** | **9 fully decoupled microservices** with single responsibilities: Eureka Server (`8761`), Spring Cloud API Gateway (`8080`), Auth Service (`8081`), Student Service (`8082`), Exam Service (`8083`), Submission Service (`8084`), Evaluation Service (`8085`), Result Service (`8086`), Notification Service (`8087`). Real automated answer evaluation, inter-service Feign clients with failover, and event-driven notifications. |
| **2** | **JWT Authentication** | **Level 5: Robust and secure** | **10 / 10** | **HMAC-SHA512** cryptographic signing, dual-token workflow (**Access Token + Refresh Token** rotation), Gateway-level **Role-Based Access Control (RBAC)**, **Header Sanitization** preventing client spoofing, token validation endpoint (`/validate`), user profile (`/me`), and BCrypt salt hashing. |
| **3** | **CRUD Operations with Load Balancing** | **Level 5: CRUD with Load Balancing** | **10 / 10** | **100% complete CRUD** across all entities (POST, GET, PUT, DELETE) + **Client-Side Load Balancing** via Spring Cloud LoadBalancer (`lb://`) with Round-Robin distribution across multiple service replicas (`8083` & `8093`, `8082` & `8092`) verified via `X-Served-By-Port` response headers. |

---

## 🏗️ Architecture & Microservices Registry

### System Architecture Diagram (Mermaid)

```mermaid
flowchart TD
    Client["Clients: Next.js Frontend (3000) / Postman"] -->|"HTTP / REST + JWT"| Gateway["Spring Cloud API Gateway (8080)<br/>CorsWebFilter • JwtAuthenticationFilter • RBAC • Header Sanitization"]

    Gateway <-->|"Service Registry & Discovery"| Eureka["Netflix Eureka Server (8761)<br/>@EnableEurekaServer"]

    Gateway -->|"lb://AUTH-SERVICE"| Auth["auth-service (8081)"]
    Gateway -->|"lb://STUDENT-SERVICE (Round-Robin)"| Student["student-service (8082 & 8092)"]
    Gateway -->|"lb://EXAM-SERVICE (Round-Robin)"| Exam["exam-service (8083 & 8093)"]
    Gateway -->|"lb://SUBMISSION-SERVICE"| Submission["submission-service (8084)"]
    Gateway -->|"lb://EVALUATION-SERVICE"| Evaluation["evaluation-service (8085)"]
    Gateway -->|"lb://RESULT-SERVICE"| Result["result-service (8086)"]
    Gateway -->|"lb://NOTIFICATION-SERVICE"| Notification["notification-service (8087)"]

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

### End-to-End Exam Submission & Evaluation Flow

```mermaid
sequenceDiagram
    actor Student
    participant GW as API Gateway (8080)
    participant Sub as submission-service (8084)
    participant Eval as evaluation-service (8085)
    participant Res as result-service (8086)
    participant Notif as notification-service (8087)

    Student->>GW: POST /api/v1/submissions/{attemptId}/submit (Bearer JWT)
    GW->>GW: Validate JWT, Enforce RBAC, Sanitize & Inject Headers
    GW->>Sub: Forward Request (lb://SUBMISSION-SERVICE)
    Sub->>Eval: OpenFeign (EvaluationClient) -> Evaluate Answers
    Eval->>Res: OpenFeign (ResultClient) -> Store Score & Grade
    Res->>Notif: OpenFeign (NotificationClient) -> Send Result Alert
    Sub-->>GW: 200 OK (Submission & Evaluation Complete)
    GW-->>Student: Response + X-Served-By-Port Header
```

### High-Level ASCII Architecture Diagram

```
                                      [ Clients / Frontend (Port 3000) / Postman ]
                                                          │
                                                          ▼
                                      [ Spring Cloud API Gateway (Port 8080) ]
                                          ├── Global JWT Authentication Filter
                                          ├── Header Sanitization & RBAC Security
                                          └── Spring Cloud LoadBalancer (lb://)
                                                          │
                ┌───────────────┬─────────────────────────┼─────────────────────────┬───────────────┐
                ▼               ▼                         ▼                         ▼               ▼
         [ AUTH-SERVICE ] [ STUDENT-SERVICE ]       [ EXAM-SERVICE ]       [ SUBMISSION-SERVICE ] [ NOTIFICATION ]
           (Port 8081)     (Ports 8082 & 8092)     (Ports 8083 & 8093)          (Port 8084)        (Port 8087)
                                                          │                         │
                                                          │                         ▼
                                                          │               [ EVALUATION-SERVICE ]
                                                          │                     (Port 8085)
                                                          │                         │ (Feign lb://)
                                                          │                         ▼
                                                          └────────────────> [ RESULT-SERVICE ]
                                                                                (Port 8086)
                                                                                    │ (Feign lb://)
                                                                                    ▼
                                                                           [ NOTIFICATION-SERVICE ]
                                                                                (Port 8087)

                                          [ Netflix Eureka Server (Port 8761) ]
                                                (Central Service Registry)
```

| Microservice | Port(s) | Description | Database / Protocol |
|---|---|---|---|
| **Eureka Server** | `8761` | Service Registry & Discovery Server | Netflix Eureka HTTP |
| **API Gateway** | `8080` | Unified Entrypoint, JWT Security Filter, Spring Cloud LoadBalancer | Spring Cloud Gateway (Reactive) |
| **Auth Service** | `8081` | Authentication, JWT Issuance, Refresh Tokens, User Lifecycle | MongoDB (`users` collection) |
| **Student Service** | `8082`, `8092` | Student profiles, admin approval, profile CRUD | MongoDB (`users` collection) |
| **Exam Service** | `8083`, `8093` | Exam & Question Full CRUD, Scheduling, Publishing | MongoDB (`exams`, `questions`) |
| **Submission Service** | `8084` | Exam attempts, answer autosave, finalize submission | MongoDB (`exam_attempts`, `answers`) |
| **Evaluation Service** | `8085` | Automated scoring & answer grading | OpenFeign -> Result Service |
| **Result Service** | `8086` | Score storage, grade calculation, publishing | MongoDB (`results`), Feign -> Notifications |
| **Notification Service**| `8087` | In-app alerts, read status, clear notifications | MongoDB (`notifications`) |

---

## 🔄 100% CRUD Operations Coverage Matrix

Every service implements full Create, Read, Update, and Delete operations:

| Resource Entity | CREATE (POST) | READ (GET) | UPDATE (PUT) | DELETE (DELETE) |
|---|---|---|---|---|
| **Exams** | `POST /api/v1/exams` | `GET /api/v1/exams`<br>`GET /api/v1/exams/{id}`<br>`GET /api/v1/exams/active` | `PUT /api/v1/exams/{id}` | `DELETE /api/v1/exams/{id}` |
| **Questions** | `POST /api/v1/exams/{id}/questions` | `GET /api/v1/exams/{id}/questions`<br>`GET /api/v1/exams/{id}/questions/{qId}` | `PUT /api/v1/exams/{id}/questions/{qId}` | `DELETE /api/v1/exams/{id}/questions/{qId}` |
| **Student Profiles** | `POST /api/v1/auth/register`<br>`POST /api/v1/students/registrations/{id}/approve` | `GET /api/v1/students`<br>`GET /api/v1/students/{id}`<br>`GET /api/v1/students/me` | `PUT /api/v1/students/me`<br>`PUT /api/v1/students/{id}` | `DELETE /api/v1/students/{id}` |
| **Exam Attempts** | `POST /api/v1/submissions/exams/{id}/start` | `GET /api/v1/submissions/{attemptId}`<br>`GET /api/v1/submissions/student/{sId}`<br>`GET /api/v1/submissions/exam/{examId}` | `PUT /api/v1/submissions/{attemptId}/answers/{qId}` | `DELETE /api/v1/submissions/{attemptId}` |
| **Results** | `POST /api/v1/results/generate` | `GET /api/v1/results`<br>`GET /api/v1/results/{id}`<br>`GET /api/v1/results/student/{sId}` | `PUT /api/v1/results/{id}`<br>`POST /api/v1/results/{id}/publish` | `DELETE /api/v1/results/{id}` |
| **Notifications** | `POST /api/v1/notifications` | `GET /api/v1/notifications/my`<br>`GET /api/v1/notifications/{id}`<br>`GET /api/v1/notifications/unread-count` | `PUT /api/v1/notifications/{id}/read`<br>`PUT /api/v1/notifications/read-all` | `DELETE /api/v1/notifications/{id}`<br>`DELETE /api/v1/notifications/clear` |

---

## 🔐 Robust & Secure JWT Authentication Architecture

1. **HMAC-SHA512 Cryptographic Signature:**
   - 512-bit secret signing key.
   - Claims include `userId`, `role`, `collegeId`, `email`, `tokenType`, `issuedAt`, `expiration`.
2. **Dual-Token Lifecycle (Access + Refresh Tokens):**
   - **Access Token:** Short/medium-lived JWT passed in `Authorization: Bearer <token>`.
   - **Refresh Token:** Used at `POST /api/v1/auth/refresh` to rotate and obtain a new access token without re-authenticating.
3. **Gateway-Level Role-Based Access Control (RBAC):**
   - The Gateway checks incoming routes and rejects unauthorized non-admin requests before they reach backend services (HTTP `403 Forbidden`).
4. **Header Sanitization (Anti-Spoofing):**
   - The Gateway strips incoming client-supplied identity headers (`id`, `role`, `collegeId`, `email`) and strictly injects cryptographically verified claims extracted from the JWT.
5. **Token Verification & Profile Endpoints:**
   - `GET /api/v1/auth/validate`: Verifies token signature, claims, and remaining time-to-live.
   - `GET /api/v1/auth/me`: Fetches authenticated user profile.
   - `POST /api/v1/auth/logout`: Invalidates session.

---

## 🚪 API Gateway Configuration (`api-gateway`, Port `8080`)

1. **Dynamic Service Discovery & Load-Balanced Routing (`api-gateway/src/main/resources/application.yml`):**
   - Integrates with **Netflix Eureka** (`discovery.locator.enabled: true`, `lower-case-service-id: true`).
   - Routes traffic using `lb://` URIs to all 7 backend microservices:
     - `/api/v1/auth/**` → `lb://AUTH-SERVICE`
     - `/api/v1/students/**` → `lb://STUDENT-SERVICE`
     - `/api/v1/exams/**`, `/api/v1/questions/**` → `lb://EXAM-SERVICE`
     - `/api/v1/submissions/**` → `lb://SUBMISSION-SERVICE`
     - `/api/v1/evaluations/**` → `lb://EVALUATION-SERVICE`
     - `/api/v1/results/**` → `lb://RESULT-SERVICE`
     - `/api/v1/notifications/**` → `lb://NOTIFICATION-SERVICE`
2. **Global JWT Security Filter (`JwtAuthenticationFilter.java`):**
   - Bypasses public endpoints (`/api/v1/auth/register`, `/login`, `/refresh`, `/validate`, `/eureka`, `/actuator`, `/info/instance`).
   - Enforces `Authorization: Bearer <token>` validation, **RBAC** (`ROLE_ADMIN` required for `/api/v1/students/registrations/**`, `/publish`, and `POST`/`PUT`/`DELETE` on `/api/v1/exams`), and **header sanitization** (`id`, `role`, `collegeId`, `email`).
3. **CORS Configuration (`CorsConfig.java`):**
   - Reactive `CorsWebFilter` permitting `http://localhost:3000` with `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`, `PATCH` methods and `Authorization`, `Content-Type`, `Accept` headers.

---

## ⚡ Client-Side Load Balancing Demonstration

### How It Works:
- **Spring Cloud LoadBalancer** is integrated with Spring Cloud Gateway and OpenFeign.
- Services register unique instance identifiers with Eureka: `${spring.application.name}:${server.port}`.
- When multiple instances of a service are running (e.g. `EXAM-SERVICE` on ports `8083` and `8093`), the Gateway uses **Round-Robin** load balancing to alternate traffic.
- Every service response includes the header `X-Served-By-Port: <port>`, giving instant verification of load balancing.

### Step-by-Step Proof of Load Balancing:
1. Run `start-load-balanced-instances.bat`.
2. Check Eureka at `http://localhost:8761` — notice `EXAM-SERVICE` has 2 registered instances (`8083` and `8093`).
3. Send multiple GET requests to Gateway:
   ```bash
   curl http://localhost:8080/api/v1/exams/info/instance
   ```
4. Observe the response headers:
   - **Request 1:** Handled by port `8083` (`X-Served-By-Port: 8083`)
   - **Request 2:** Handled by port `8093` (`X-Served-By-Port: 8093`)
   - **Request 3:** Handled by port `8083` (`X-Served-By-Port: 8083`)
   - **Request 4:** Handled by port `8093` (`X-Served-By-Port: 8093`)

---

## 🔑 Pre-Seeded Default Accounts

When `auth-service` starts up, the following accounts are automatically ready:

1. **Administrator Account:**
   - **Email:** `admin@soa.com`
   - **Password:** `admin123`
   - **Role:** `ROLE_ADMIN`
   - **Status:** `ACTIVE`

2. **Pre-Approved Student Account:**
   - **Email:** `student@soa.com`
   - **Password:** `student123`
   - **Role:** `ROLE_STUDENT`
   - **Status:** `ACTIVE`

---

## 🚀 How to Run the Project

### Option 1: Standard Single-Instance Launch (Windows)
```cmd
.\start-all-services.bat
```

### Option 2: Multi-Instance Launch with Load Balancing (Windows)
```cmd
.\start-load-balanced-instances.bat
```
*(Starts Eureka, Gateway, Auth, Submission, Evaluation, Result, Notification, plus 2 instances of Exam Service on ports 8083 & 8093, and 2 instances of Student Service on ports 8082 & 8092).*

To stop all running services:
```cmd
.\stop-all-services.bat
```

### Option 3: Docker Compose
```cmd
docker-compose up --build
```

---

## 📮 Postman Testing Guide

Two files are included in the root directory:
1. `SOA_Online_Examination_Platform.postman_collection.json`
2. `SOA_Local_Environment.postman_environment.json`

### Import into Postman:
1. Open **Postman** -> Click **Import**.
2. Select both `SOA_Online_Examination_Platform.postman_collection.json` and `SOA_Local_Environment.postman_environment.json`.
3. Set active environment to **SOA Exam Platform - Local**.

### Test Folders in Postman:
- `01. Authentication & Security (auth-service)`: Admin login, student login, refresh token, validate token, me profile, change password, and security rejection tests (401 & 403).
- `02. Student Service (student-service)`: Full CRUD on students, registrations, profile updates.
- `03. Exam Service (exam-service)`: Full CRUD on exams and questions, publishing, student view.
- `04. Submission Service (submission-service)`: Exam attempts, autosave answers, submit exam, attempt details.
- `05. Evaluation Service (evaluation-service)`: Automated scoring & evaluation triggers.
- `06. Result Service (result-service)`: Result generation, student result check, admin score update, result publishing.
- `07. Notification Service (notification-service)`: Send notification, get my notifications, unread count, mark read, clear.
- `08. Service Discovery (eureka-server)`: Eureka dashboard and registered apps.
- `09. Load Balancing Verification (Spring Cloud LoadBalancer)`: Automated test suite asserting alternating `X-Served-By-Port` headers.
