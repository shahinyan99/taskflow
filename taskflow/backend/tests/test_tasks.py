import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
import app.main as main_module

app = main_module.app

TEST_ENGINE = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestSessionLocal = sessionmaker(bind=TEST_ENGINE, autoflush=False, autocommit=False)


@pytest.fixture()
def client(monkeypatch):
    monkeypatch.setattr(main_module, "engine", TEST_ENGINE)
    Base.metadata.create_all(bind=TEST_ENGINE)

    def override_get_db():
        db = TestSessionLocal()
        try:
            yield db
        finally:
            db.close()

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client

    app.dependency_overrides.clear()
    Base.metadata.drop_all(bind=TEST_ENGINE)


def test_create_and_get_task(client):
    response = client.post(
        "/api/tasks",
        json={
            "title": "Review graph algorithms",
            "description": "Practice BFS and DFS",
            "priority": "high",
        },
    )
    assert response.status_code == 201
    created = response.json()
    assert created["title"] == "Review graph algorithms"
    assert created["status"] == "pending"

    fetched = client.get(f"/api/tasks/{created['id']}")
    assert fetched.status_code == 200
    assert fetched.json()["id"] == created["id"]


def test_filter_and_update_task(client):
    created = client.post("/api/tasks", json={"title": "Build API"}).json()

    assert len(client.get("/api/tasks?status=pending").json()) == 1

    updated = client.patch(
        f"/api/tasks/{created['id']}",
        json={"status": "completed"},
    )
    assert updated.status_code == 200
    assert updated.json()["status"] == "completed"
    assert client.get("/api/tasks?status=pending").json() == []


def test_delete_task(client):
    created = client.post("/api/tasks", json={"title": "Temporary task"}).json()

    deleted = client.delete(f"/api/tasks/{created['id']}")
    assert deleted.status_code == 204
    assert client.get(f"/api/tasks/{created['id']}").status_code == 404


def test_reject_invalid_priority(client):
    response = client.post(
        "/api/tasks",
        json={"title": "Invalid task", "priority": "urgent"},
    )
    assert response.status_code == 422
