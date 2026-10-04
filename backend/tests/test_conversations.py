from uuid import uuid4

from fastapi.testclient import TestClient

from tests.test_api import create_runtime, register


def create_conversation(client: TestClient, headers: dict[str, str], **overrides: object) -> str:
    payload = {"title": "Persistent conversation", **overrides}
    response = client.post("/api/v1/conversations", headers=headers, json=payload)
    assert response.status_code == 201, response.text
    return response.json()["id"]


def test_conversation_creation_requires_authentication(client: TestClient) -> None:
    assert client.post("/api/v1/conversations", json={"title": "No token"}).status_code == 401
    headers = register(client, "conversation-create")
    conversation_id = create_conversation(client, headers)
    assert client.get(f"/api/v1/conversations/{conversation_id}", headers=headers).status_code == 200


def test_conversations_are_listed_and_isolated_by_user(client: TestClient) -> None:
    owner_headers = register(client, "conversation-owner")
    other_headers = register(client, "conversation-other")
    conversation_id = create_conversation(client, owner_headers, title="Owner only")
    owner_list = client.get("/api/v1/conversations", headers=owner_headers)
    assert owner_list.status_code == 200
    assert [item["id"] for item in owner_list.json()["items"]] == [conversation_id]
    assert client.get("/api/v1/conversations", headers=other_headers).json() == {"items": [], "total": 0}
    assert client.get(f"/api/v1/conversations/{conversation_id}", headers=other_headers).status_code == 404
    assert (
        client.patch(
            f"/api/v1/conversations/{conversation_id}", headers=other_headers, json={"title": "Not allowed"}
        ).status_code
        == 404
    )
    assert client.delete(f"/api/v1/conversations/{conversation_id}", headers=other_headers).status_code == 404


def test_messages_persist_in_order_across_login_and_enforce_ownership(client: TestClient) -> None:
    email = f"conversation-login-{uuid4()}@example.com"
    registration = client.post(
        "/api/v1/auth/register",
        json={"email": email, "name": "Persistent User", "password": "secure-password-123"},
    )
    headers = {"Authorization": f"Bearer {registration.json()['access_token']}"}
    other_headers = register(client, "message-other")
    conversation_id = create_conversation(client, headers)
    for role, content in (("user", "First message"), ("assistant", "Second message"), ("user", "Third message")):
        response = client.post(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers=headers,
            json={"role": role, "content": content},
        )
        assert response.status_code == 201, response.text
    assert (
        client.post(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers=other_headers,
            json={"role": "user", "content": "Intrusion"},
        ).status_code
        == 404
    )
    relogin = client.post("/api/v1/auth/login", json={"email": email, "password": "secure-password-123"})
    relogin_headers = {"Authorization": f"Bearer {relogin.json()['access_token']}"}
    messages = client.get(f"/api/v1/conversations/{conversation_id}/messages", headers=relogin_headers)
    assert messages.status_code == 200
    assert [message["content"] for message in messages.json()["items"]] == [
        "First message",
        "Second message",
        "Third message",
    ]


def test_message_model_usage_history_updates_without_machine_data(client: TestClient) -> None:
    headers = register(client, "model-history")
    runtime_id = create_runtime(client, headers)
    model_id = client.get("/api/v1/models", params={"category": "TEXT"}).json()[0]["id"]
    conversation_id = create_conversation(client, headers)
    for content in ("Use this model", "Use it again"):
        response = client.post(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers=headers,
            json={"role": "user", "content": content, "model_id": model_id, "runtime_id": runtime_id},
        )
        assert response.status_code == 201, response.text
        assert response.json()["runtime_type"] == "LOCAL"
    history = client.get("/api/v1/conversations/model-history", headers=headers)
    assert history.status_code == 200
    assert history.json()["total"] == 1
    record = history.json()["items"][0]
    assert record["model_id"] == model_id
    assert record["usage_count"] == 2
    assert record["last_runtime_type"] == "LOCAL"
    assert "path" not in record["metadata"]
    conversation = client.get(f"/api/v1/conversations/{conversation_id}", headers=headers).json()
    assert conversation["model_id"] == model_id
    assert conversation["runtime_type"] == "LOCAL"


def test_conversation_deletion_cascades_to_messages(client: TestClient) -> None:
    headers = register(client, "conversation-delete")
    conversation_id = create_conversation(client, headers)
    assert (
        client.post(
            f"/api/v1/conversations/{conversation_id}/messages",
            headers=headers,
            json={"role": "user", "content": "Delete me"},
        ).status_code
        == 201
    )
    assert client.delete(f"/api/v1/conversations/{conversation_id}", headers=headers).status_code == 204
    assert client.get(f"/api/v1/conversations/{conversation_id}", headers=headers).status_code == 404
    assert client.get(f"/api/v1/conversations/{conversation_id}/messages", headers=headers).status_code == 404
