# TaskFlow — Project Specification

**Document version:** 1.1  
**Project status:** Core functionality implemented; Docker integration in progress  
**Application type:** Full-stack web application  
**Purpose:** Personal task management

---

## 1. Project Overview

TaskFlow is a web-based task management application that allows users to create, view, edit, organize, and delete tasks.

The main goal is to provide a simple interface for managing everyday activities while demonstrating a complete full-stack application architecture.

The application consists of three main layers:

1. **Frontend:** React application responsible for the user interface and user interactions.
2. **Backend:** FastAPI application responsible for business logic, request validation, and communication with the database.
3. **Database:** PostgreSQL responsible for persistent data storage.

The frontend communicates with the backend through HTTP requests using JSON. The backend communicates with PostgreSQL through SQLAlchemy ORM.

The frontend must never communicate directly with the database.

## 2. Technology Stack

### Frontend

- React
- JavaScript
- Vite
- HTML
- CSS
- Fetch API for HTTP communication

### Backend

- Python
- FastAPI
- Pydantic for request and response validation
- SQLAlchemy ORM
- Psycopg PostgreSQL driver

### Database

- PostgreSQL

### Testing and Development

- Pytest for backend testing
- Swagger UI for API testing
- Visual Studio Code as the development environment
- Git and GitHub for version control

## 3. Functional Requirements

### 3.1 Create Tasks

Users must be able to create a new task.

Each task must contain:

- Title (required, maximum 120 characters).
- Description (optional, maximum 1000 characters).
- Priority (low, medium, or high).

When a task is created:

- Its initial status must be `pending`.
- Its creation timestamp must be generated automatically.
- Its update timestamp must be generated automatically.
- The task must be saved in PostgreSQL.
- The updated task list must be displayed in the frontend.

### 3.2 View Tasks

Users must be able to see their existing tasks.

Each task displays:

- Title.
- Description, when provided.
- Priority.
- Current status.

Tasks must be ordered by creation time, newest first.

The application must display an appropriate loading state while retrieving tasks and an empty state when no tasks are available.

### 3.3 Filter Tasks

Users must be able to filter tasks by status.

Available filters:

- All
- Pending
- In progress
- Completed

Selecting a filter must retrieve the corresponding tasks from the backend.

The task summary counters must reflect the currently displayed task list.

### 3.4 Update Task Status

Users must be able to change a task's status.

Available statuses:

- `pending`
- `in_progress`
- `completed`

A status change must be sent to the backend using an HTTP PATCH request and persisted in PostgreSQL.

### 3.5 Edit Tasks

Users must be able to edit an existing task.

The editing interface must allow modification of:

- Title
- Description
- Priority

The editing process must support:

1. Opening an existing task in editing mode.
2. Loading its current values into the editing form.
3. Modifying the values.
4. Saving the changes.
5. Canceling the editing process without saving.

The backend must validate the submitted changes and update the database.

The task status must remain unchanged when editing these fields.

### 3.6 Delete Tasks

Users must be able to delete an existing task.

Before deletion, the application must ask for confirmation.

After successful deletion:

- The task must be removed from PostgreSQL.
- The frontend task list must be refreshed.
- The task must no longer appear in the application.

## 4. Data Model

The application currently uses one primary database entity: `Task`.

### Task

| Field | Type | Description |
|---|---|---|
| id | Integer | Primary key, automatically generated |
| title | String(120) | Required task title |
| description | Text | Optional task description |
| priority | Enum | low, medium, high |
| status | Enum | pending, in_progress, completed |
| created_at | DateTime | Creation timestamp |
| updated_at | DateTime | Last update timestamp |

### Default Values

- `priority`: medium
- `status`: pending
- `description`: empty string

The `created_at` field is assigned when a task is created.

The `updated_at` field is automatically refreshed when a task is updated.

## 5. Backend API Specification

The backend exposes the following REST API endpoints.

Base URL (local development):

`http://127.0.0.1:8000`

### GET /api/tasks

Returns a list of tasks.

Optional query parameter:

- `status`: filters tasks by status.

Example:

`GET /api/tasks?status=pending`

### GET /api/tasks/{task_id}

Returns one task by its ID.

Returns HTTP 404 if the task does not exist.

### POST /api/tasks

Creates a new task.

Example request body:

```json
{
  "title": "Learn React",
  "description": "Understand React fundamentals",
  "priority": "high"
}
```

Returns HTTP 201 when successful.

### PATCH /api/tasks/{task_id}

Updates an existing task.

Supports partial updates of:

- title
- description
- priority
- status

Only the submitted fields should be changed.

Returns HTTP 404 if the task does not exist.

### DELETE /api/tasks/{task_id}

Deletes an existing task.

Returns HTTP 204 when successful.

Returns HTTP 404 if the task does not exist.

## 6. Frontend Requirements

The frontend must provide:

- A task creation form.
- A task list.
- Task status filters.
- Task summary counters.
- Inline task editing.
- Task deletion with confirmation.
- Loading and empty states.
- Error messages when an operation fails.

The frontend must maintain its own UI state using React state management.

The frontend must communicate with the backend through HTTP requests and must not contain database access logic.

## 7. Application Architecture

The expected communication flow is:

**User → React → HTTP/JSON → FastAPI → Pydantic → SQLAlchemy → PostgreSQL**

For responses:

**PostgreSQL → SQLAlchemy → FastAPI → JSON → React → Updated UI**

Responsibilities must remain separated:

- React handles presentation and user interactions.
- FastAPI handles API endpoints and request processing.
- Pydantic validates incoming and outgoing data.
- SQLAlchemy handles database operations.
- PostgreSQL stores persistent application data.

## 8. Error Handling and Validation

The application must:

- Reject missing or invalid task titles.
- Enforce the title and description length limits.
- Accept only supported priority and status values.
- Return HTTP 404 when a requested task does not exist.
- Return appropriate validation errors for invalid requests.
- Display meaningful error messages in the frontend.
- Avoid closing the editing interface as though a save succeeded when the backend update fails.

## 9. Testing Requirements

The backend must have automated tests covering the main API operations.

The current testing scope includes:

- Creating tasks.
- Retrieving tasks.
- Filtering tasks.
- Updating tasks.
- Deleting tasks.
- Handling invalid priority values.

Tests must be executable using Pytest.

## 10. Non-Functional Requirements

### Maintainability

- Keep frontend, backend, and database responsibilities separated.
- Organize backend code into routers, models, schemas, and database configuration.
- Keep React components and application logic understandable.
- Avoid unnecessary duplication.

### Usability

- Provide a clean and responsive interface.
- Make task operations easy to understand.
- Provide feedback for loading, empty, success, and error situations.

### Data Persistence

- Tasks must remain stored in PostgreSQL after the application is restarted.
- Database credentials must be stored in environment variables rather than committed to Git.

### Development

- Frontend and backend must be independently runnable during development.
- API endpoints must be accessible through Swagger UI.

## 11. Current Scope Limitations

The following capabilities are not currently part of the implemented application:

- User registration and authentication.
- Multiple users and user-specific tasks.
- Task search.
- Sorting options selected by the user.
- Due dates and deadlines.
- Task categories or tags.
- Subtasks.
- Task attachments.
- Notifications and reminders.
- Pagination.
- Deployment to a production server.

These are potential future improvements, not existing functionality.

## 12. Acceptance Criteria

Version 1.0 is considered functionally complete when:

1. A user can create a task.
2. A user can view all tasks.
3. A user can filter tasks by status.
4. A user can change a task's status.
5. A user can edit a task's title, description, and priority.
6. A user can cancel editing without changing the task.
7. A user can delete a task after confirmation.
8. All successful changes are persisted in PostgreSQL.
9. The frontend displays the updated information after operations.
10. Backend tests pass.

## 13. Specification Change Management

This specification is the baseline for future development.

Any new functionality or significant architectural change must follow this process:

1. Identify the proposed change.
2. Explain why it is needed.
3. Define its functional requirements.
4. Identify affected frontend, backend, and database components.
5. Update this specification.
6. Implement the change.
7. Test the implementation against the updated requirements.

Versioning rules:

- **Patch version (1.0.1):** Clarifications or corrections that do not change functionality.
- **Minor version (1.1):** New functionality that does not fundamentally change the application.
- **Major version (2.0):** Significant architectural or fundamental requirement changes.

The specification must always describe the actual agreed project scope, not imagined or partially implemented functionality.

## 14. Docker and Containerization Requirements (v1.1)

### 14.1 Objective

The application must support running its frontend, backend, and database in separate Docker containers.

Docker Compose must orchestrate the application services.

### 14.2 Services

The Docker environment must contain three services:

- **Frontend:** React application.
- **Backend:** FastAPI application.
- **Database:** PostgreSQL database.

### 14.3 Requirements

1. Each application component must have an appropriate Docker configuration.
2. Docker Compose must start and manage all three services.
3. The frontend must communicate with the backend.
4. The backend must communicate with PostgreSQL using the internal Docker network.
5. Database credentials must be supplied through environment variables.
6. PostgreSQL data must persist through a Docker volume.
7. The application must be startable using a single Docker Compose command.
8. The existing local development workflow must remain available.

### 14.4 Acceptance Criteria

Docker integration is complete when:

- All three containers start successfully.
- The frontend is accessible from the host machine.
- The backend API is accessible from the host machine.
- The backend can connect to PostgreSQL.
- Users can create, view, edit, and delete tasks through the Dockerized application.
- PostgreSQL data survives container recreation.
- The application can be started and stopped using Docker Compose.