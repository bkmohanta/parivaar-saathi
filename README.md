## Project Modules

Parivaar Saathi is designed as a complete family healthcare and care-management system. The current implementation focuses on the responsive frontend and core user workflows, while additional system modules are planned for subsequent development phases.

### Current Frontend Modules

The current frontend provides the following user-facing modules:

- **Dashboard** — Role-specific overview of care activities and important information.
- **Medications** — Manage and view prescribed medications, dosage, frequency, timing, and instructions.
- **Reminders & Doses** — Medication reminders and dose-status tracking.
- **Care Tasks** — Create, manage, and track day-to-day care activities for caregivers.
- **Doctor Visits** — Manage and view appointments and consultation information.
- **Medical Records** — Access and organize medical documents and health records.
- **Family Circle** — Manage family members and care-group information.
- **Patient Medical Sheet** — View consolidated patient information, conditions, allergies, medications, and clinical notes.
- **Adherence Analytics** — Visualize medication adherence and related care activity.
- **User & System Settings** — Manage user-related preferences and application settings.

### Planned System Modules

The following modules are part of the proposed complete system but are not currently exposed as separate frontend features:

- **Backend API Layer**
  - RESTful APIs for communication between the frontend and server.
  - Centralized business logic and data processing.

- **Relational Database**
  - Persistent storage using a relational database such as MySQL.
  - Structured storage for users, families, patients, medications, appointments, documents, reminders, care tasks, and adherence records.

- **Server-Side Authentication & Authorization**
  - Secure user authentication.
  - Server-side role-based access control.
  - Protected API endpoints based on user roles and permissions.

- **Password Hashing**
  - User passwords will never be stored as plain text.
  - Passwords will be securely hashed before being stored in the database.
  - A secure password-hashing algorithm such as **bcrypt** will be used during backend implementation.
  - Password verification will be performed by comparing the entered password against its stored hash rather than retrieving or storing the original password.

- **Production Data Persistence**
  - Migration from the current browser-based localStorage persistence layer to a centralized backend database.

- **Deployment & Production Infrastructure**
  - Deployment of the frontend and backend.
  - Database hosting and production configuration.

### Development Scope

The project is being developed incrementally.

**Phase 1 — Frontend**

- React-based responsive user interface
- Role-specific dashboards
- Navigation and routing
- CRUD workflows
- Client-side role-based UI
- Form validation
- LocalStorage-based persistence
- Data visualization using charts

**Phase 2 — Backend & Database**

- Node.js / Express backend
- REST API development
- MySQL database integration
- Server-side authentication and authorization
- Persistent centralized data storage
- Secure API communication

**Phase 3 — Testing & Deployment**

- Functional testing
- Integration testing
- Security and authorization testing
- Production deployment
- Performance and reliability improvements

> **Note:** The current frontend uses localStorage as a client-side persistence layer for development and demonstration. It is not intended to replace a production database. The backend, database, server-side authorization, security, and deployment components represent the subsequent implementation scope of the complete system.