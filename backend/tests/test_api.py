from uuid import uuid4

from fastapi.testclient import TestClient


def register(client: TestClient, prefix: str = "user") -> dict[str, str]:
    response = client.post(
        "/api/v1/auth/register",
        json={"email": f"{prefix}-{uuid4()}@example.com", "name": "Test User", "password": "secure-password-123"},
    )
    assert response.status_code == 201, response.text
    return {"Authorization": f"Bearer {response.json()['access_token']}"}


def create_runtime(client: TestClient, headers: dict[str, str]) -> str:
    response = client.post("/api/v1/runtimes", headers=headers, json={"type": "LOCAL", "name": "Dev runtime"})
    assert response.status_code == 201, response.text
    return response.json()["id"]


def test_health_endpoints(client: TestClient) -> None:
    assert client.get("/health").json() == {"status": "ok"}
    assert client.get("/api/v1/health").json() == {"status": "ok"}


def test_registration_login_and_authentication(client: TestClient) -> None:
    headers = register(client, "auth")
    me = client.get("/api/v1/auth/me", headers=headers)
    assert me.status_code == 200
    assert me.json()["email"].startswith("auth-")
    login = client.post("/api/v1/auth/login", json={"email": me.json()["email"], "password": "secure-password-123"})
    assert login.status_code == 200
    assert login.json()["token_type"] == "bearer"


def test_model_listing_and_category_filtering(client: TestClient) -> None:
    models = client.get("/api/v1/models")
    assert models.status_code == 200
    assert len(models.json()) == 6
    for category in ("TEXT", "IMAGE", "AUDIO"):
        response = client.get("/api/v1/models", params={"category": category})
        assert response.status_code == 200
        assert len(response.json()) == 2
        assert {item["category"] for item in response.json()} == {category}


def test_runtime_creation_and_protection(client: TestClient) -> None:
    assert client.get("/api/v1/runtimes").status_code == 401
    headers = register(client, "runtime")
    runtime_id = create_runtime(client, headers)
    response = client.get(f"/api/v1/runtimes/{runtime_id}/hardware", headers=headers)
    assert response.status_code == 200
    assert response.json()["runtime_id"] == runtime_id


def test_project_ownership_is_enforced(client: TestClient) -> None:
    owner_headers = register(client, "owner")
    other_headers = register(client, "other")
    created = client.post("/api/v1/projects", headers=owner_headers, json={"name": "Private Project"})
    assert created.status_code == 201
    project_id = created.json()["id"]
    assert client.get(f"/api/v1/projects/{project_id}", headers=other_headers).status_code == 404
    assert client.get(f"/api/v1/projects/{project_id}", headers=owner_headers).status_code == 200


def test_workflow_crud_and_development_billing(client: TestClient) -> None:
    headers = register(client, "workflow")
    project = client.post("/api/v1/projects", headers=headers, json={"name": "Workflow Project"})
    assert project.status_code == 201
    project_id = project.json()["id"]
    created = client.post(
        f"/api/v1/projects/{project_id}/workflows",
        headers=headers,
        json={"name": "Starter workflow", "definition": {"nodes": [], "edges": []}},
    )
    assert created.status_code == 201
    workflow_id = created.json()["id"]
    assert client.get(f"/api/v1/projects/{project_id}/workflows", headers=headers).status_code == 200
    updated = client.patch(
        f"/api/v1/workflows/{workflow_id}", headers=headers, json={"definition": {"nodes": [{"id": "input"}]}}
    )
    assert updated.status_code == 200
    assert updated.json()["definition"]["nodes"] == [{"id": "input"}]
    assert client.delete(f"/api/v1/workflows/{workflow_id}", headers=headers).status_code == 204
    assert client.get("/api/v1/billing/subscription", headers=headers).json()["plan"] == "free"
    assert client.post("/api/v1/billing/checkout", headers=headers, json={"plan": "pro"}).status_code == 200


def test_inference_job_creation_and_invalid_dependencies(client: TestClient) -> None:
    headers = register(client, "inference")
    runtime_id = create_runtime(client, headers)
    model_id = client.get("/api/v1/models", params={"category": "TEXT"}).json()[0]["id"]
    created = client.post(
        "/api/v1/inference/jobs",
        headers=headers,
        json={"model_id": model_id, "runtime_id": runtime_id, "input": {"prompt": "Hello"}},
    )
    assert created.status_code == 202, created.text
    assert created.json()["status"] == "QUEUED"
    job = client.get(f"/api/v1/inference/jobs/{created.json()['id']}", headers=headers)
    assert job.status_code == 200
    assert job.json()["status"] == "COMPLETED"
    assert client.get("/api/v1/usage", headers=headers).json()["inference_count"] == 1
    bad_model = client.post(
        "/api/v1/inference/jobs",
        headers=headers,
        json={"model_id": str(uuid4()), "runtime_id": runtime_id, "input": {"prompt": "Hello"}},
    )
    assert bad_model.status_code == 404
    bad_runtime = client.post(
        "/api/v1/inference/jobs",
        headers=headers,
        json={"model_id": model_id, "runtime_id": str(uuid4()), "input": {"prompt": "Hello"}},
    )
    assert bad_runtime.status_code == 404
