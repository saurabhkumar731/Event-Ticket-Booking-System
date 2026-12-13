from fastapi.testclient import TestClient


def test_login_and_protected_identity(app, db):
    client = TestClient(app)
    account = {"email": "ada@example.org", "password": "example-pass"}
    assert client.post("/api/auth/register", json={**account, "name": "Ada Lovelace"}).status_code == 201
    assert client.post("/api/auth/register", json={**account, "name": "Ada Lovelace"}).status_code == 409
    assert client.post("/api/auth/login", json={**account, "password": "incorrect"}).status_code == 401
    token = client.post("/api/auth/login", json=account).json()["access_token"]
    assert client.get("/api/me").status_code == 401
    assert client.get("/api/me", headers={"Authorization": f"Bearer {token}"}).json() == {
        "id": 1, "name": "Ada Lovelace", "email": account["email"], "admin": False
    }
    db.users.update_one({"_id": 1}, {"$unset": {"name": ""}})
    assert client.get("/api/me", headers={"Authorization": f"Bearer {token}"}).json()["name"] == "ada"
