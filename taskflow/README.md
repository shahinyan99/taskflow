# TaskFlow

A small full-stack task manager built with **FastAPI**, **PostgreSQL**, **SQLAlchemy**, and **React**.

TaskFlow lets you create tasks, set priorities, track progress, filter by status, edit tasks, and delete them. It is intentionally compact, but demonstrates a complete frontend-to-backend workflow.

## Features

- Create, read, update, and delete tasks (CRUD)
- Task priorities: `low`, `medium`, `high`
- Task statuses: `pending`, `in_progress`, `completed`
- Filter tasks by status
- Persistent PostgreSQL storage
- Request validation with Pydantic
- API tests with pytest using an isolated in-memory SQLite test database
- Interactive API documentation with Swagger UI

## Project structure

```text
taskflow/
├── .env.example
├── compose.yaml
├── backend/
│   ├── app/
│   │   ├── __init__.py
│   │   ├── database.py
│   │   ├── main.py
│   │   ├── models.py
│   │   ├── schemas.py
│   │   └── routers/
│   │       ├── __init__.py
│   │       └── tasks.py
│   ├── tests/
│   │   └── test_tasks.py
│   ├── .env.example
│   ├── Dockerfile
│   └── requirements.txt
└── frontend/
    ├── Dockerfile
    ├── index.html
    ├── package.json
    └── src/
        ├── App.jsx
        ├── main.jsx
        └── style.css
```

## Requirements

- Python 3.10+
- Node.js 18+
- PostgreSQL 14+ (or Docker to run PostgreSQL)
- Docker with Docker Compose for the containerized setup

## Run the full stack with Docker

From the project root:

```bash
cp .env.example .env
docker compose up --build
```

The application is then available at:

- Frontend: http://localhost:5173
- API: http://localhost:8000
- Swagger UI: http://localhost:8000/docs

The compose setup starts PostgreSQL, FastAPI, and the built React frontend. PostgreSQL data is stored in the `taskflow_postgres_data` volume and survives container recreation.

Stop the containers with:

```bash
docker compose down
```

To remove the persisted database as well:

```bash
docker compose down -v
```

## 1. Start PostgreSQL

The easiest option if you have Docker installed is:

```bash
docker run --name taskflow-postgres \
  -e POSTGRES_USER=taskflow \
  -e POSTGRES_PASSWORD=taskflow \
  -e POSTGRES_DB=taskflow \
  -p 5432:5432 \
  -d postgres:16
```

If the container already exists and is stopped, start it with:

```bash
docker start taskflow-postgres
```

Alternatively, install PostgreSQL locally and create a database and user named `taskflow`.

## 2. Configure and run the backend

Open a terminal in the project directory:

```bash
cd backend
cp .env.example .env
python3 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
uvicorn app.main:app --reload
```

The `.env` file contains the PostgreSQL connection string:

```env
DATABASE_URL=postgresql+psycopg://taskflow:taskflow@localhost:5432/taskflow
```

Update the username, password, host, port, or database name if your PostgreSQL configuration differs. Keep `.env` private; it is excluded by `.gitignore`. Commit `.env.example`, not `.env`.

The API runs at `http://127.0.0.1:8000`.

- Swagger UI: http://127.0.0.1:8000/docs
- Health check: http://127.0.0.1:8000/health

Tables are created automatically when the API starts.

## 3. Run the frontend

In a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open the local URL printed by Vite (usually `http://localhost:5173`).

The frontend expects the API at `http://127.0.0.1:8000`. You can override it by creating `frontend/.env`:

```env
VITE_API_URL=http://127.0.0.1:8000
```

## Run the tests

From the `backend` directory, with the virtual environment activated:

```bash
pytest
```

The tests use an isolated in-memory SQLite database, so PostgreSQL does not need to be running to execute the test suite.

## API overview

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/tasks` | List tasks; optional `?status=pending` filter |
| `GET` | `/api/tasks/{task_id}` | Get one task |
| `POST` | `/api/tasks` | Create a task |
| `PATCH` | `/api/tasks/{task_id}` | Update task fields |
| `DELETE` | `/api/tasks/{task_id}` | Delete a task |

Example request body:

```json
{
  "title": "Review graph algorithms",
  "description": "Practice BFS and DFS",
  "priority": "high",
  "status": "pending"
}
```

## Design notes

- The API layer is separated from database models and request/response schemas.
- SQLAlchemy handles database access; PostgreSQL is the application database.
- Psycopg 3 is the PostgreSQL driver.
- The frontend communicates with the backend only through HTTP requests.
- The project intentionally has no authentication or user accounts. It is a single-user portfolio project, not a production multi-user service.
- The schema is created on application startup for simplicity. For a larger application, use Alembic migrations to manage schema changes.

## Possible next improvements

1. Add Alembic database migrations.
2. Add pagination and sorting.
3. Add user authentication and per-user tasks.
4. Add due dates and overdue-task indicators.
5. Add more advanced production deployment configuration.
6. Deploy the frontend and backend.

## License

MIT — see [LICENSE](LICENSE).

## Documentation

- [Project Specification](docs/PROJECT_SPECIFICATION.md) — Functional and technical requirements for TaskFlow.
