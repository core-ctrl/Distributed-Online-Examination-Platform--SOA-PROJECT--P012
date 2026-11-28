# SOA Project Frontend

A modern, responsive frontend application built for the Service-Oriented Architecture (SOA) project, designed to handle an educational or examination management system. 

The application is structured into two main roles: **Admin** and **Student**, each with its own isolated modules and specific access rights.

## Tech Stack
- **Framework:** Next.js 14 (App Router)
- **Library:** React 18
- **Styling:** Tailwind CSS
- **Animations:** Framer Motion
- **Icons:** Lucide React
- **Language:** TypeScript

## Application Architecture

The application is built using the Next.js App Router and utilizes modular directories for different user types. The primary routing layer is divided into:
- `/admin/*`: Restricted to administrative tasks and management.
- `/student/*`: Restricted to student activities.

## Roles and Access

The system enforces strict Role-Based Access Control (RBAC) defining what each role can access and manage within the application.

### 1. Admin Role
The Admin role is designed for faculty, administrators, or evaluators who need comprehensive control over the system's core functions.

**Access & Capabilities:**
- **Dashboard (`/admin/dashboard`)**: High-level overview of system metrics, active exams, and recent activities.
- **Exams Management (`/admin/exams`)**: Create, update, schedule, and delete exams.
- **Students Management (`/admin/students`)**: View student profiles, manage enrollments, and track individual progress.
- **Evaluations (`/admin/evaluations`)**: Review and grade student submissions manually where automated grading isn't applicable.
- **Results (`/admin/results`)**: Publish results and manage the final scorecards.
- **Analytics (`/admin/analytics`)**: Detailed insights and reports on overall performance, system usage, and pass/fail metrics.
- **Audit Logs (`/admin/audit-logs`)**: Track system changes, login activities, and critical administrative actions for security.
- **Services (`/admin/services`)**: Manage integrations or underlying backend services.
- **Submissions (`/admin/submissions`)**: Overview of all exams submitted by students.

### 2. Student Role
The Student role is designated for the end-users (learners) interacting with the evaluation system. Their view is focused on taking exams and monitoring their own progress.

**Access & Capabilities:**
- **Dashboard (`/student/dashboard`)**: Personalized view of upcoming exams, recent notifications, and quick stats.
- **Exams (`/student/exams`)**: Access to scheduled exams, active test-taking interfaces, and past exam history.
- **Results (`/student/results`)**: View published grades, detailed scorecards, and feedback on completed exams.
- **Profile (`/student/profile`)**: Manage personal information, account settings, and preferences.

## Getting Started

Follow these instructions to set up the project locally.

### Prerequisites
- Node.js (v18 or higher recommended)
- npm or yarn

### Installation
1. Clone the repository and navigate into the project directory:
   ```bash
   cd "SOA PROJECT-Frontend"
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm run dev
   ```

4. Open [http://localhost:3000](http://localhost:3000) in your browser to see the result.

## Project Structure Highlights
- `app/admin/`: Contains all administrative pages and layouts.
- `app/student/`: Contains all student-facing pages and layouts.
- `components/ui/`: Shared, reusable UI components built with Tailwind CSS and Framer Motion.
- `lib/api/`: Centralized API service handlers.
- `lib/types/`: Shared TypeScript definitions and interfaces.
- `lib/mock-data.ts`: Mock configurations used for local development when backend services are unavailable.

## Scripts
- `npm run dev`: Starts the application in development mode with Turbopack.
- `npm run build`: Compiles the application for production deployment.
- `npm run start`: Starts the compiled production application.
- `npm run lint`: Runs ESLint to check for code quality issues.
