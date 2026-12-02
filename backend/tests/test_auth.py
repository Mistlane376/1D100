from datetime import datetime, timedelta, timezone

import jwt
import pytest

from app.config import ALGORITHM, SECRET_KEY

PASSWORD = "password123"

#两个简单的小工具
def register(client, username: str = "alice"):
    return client.post(
        "/api/auth/register",
        json={"username": username, "password": PASSWORD},
    )


def login(client, username: str = "alice", password: str = PASSWORD):
    return client.post(
        "/api/auth/login",
        json={"username": username, "password": password},
    )


def auth_header(token: str) -> dict[str, str]:
    return {"Authorization": f"Bearer {token}"}




#检测健康
def test_health(client):
    r = client.get("/api/health")
    assert r.status_code == 200
    assert r.json() == {"ok": True}



#检测注册成功
def test_register_success(client):
    r = register(client)
    assert r.status_code == 201

    body = r.json()
    assert body["id"] > 0
    assert body["username"] == "alice"
    assert "password_hash" not in body
    assert "created_at" in body

#检测重名情况
def test_register_duplicate_username(client):
    assert register(client).status_code == 201

    r = register(client)
    assert r.status_code == 409
    assert r.json()["detail"] == "用户名已被占用"


@pytest.mark.parametrize(
    "payload",
    [
        {"username": "", "password": PASSWORD},          # 用户名为空
        {"username": "bad name", "password": PASSWORD},  # 含空格
        {"username": "alice", "password": "1234567"},    # 密码不足 8 位
    ],
)

#检测注册失败
def test_register_validation(client, payload):
    r = client.post("/api/auth/register", json=payload)
    assert r.status_code == 422


#检测
def test_login_success(client):
    register(client)

    r = login(client)
    assert r.status_code == 200

    body = r.json()
    assert body["token_type"] == "bearer"
    assert body["expires_in"] > 0
    assert body["access_token"]
    assert body["user"]["username"] == "alice"

#检测
def test_login_wrong_password(client):
    register(client)

    r = login(client, password="wrong-password")
    assert r.status_code == 401
    assert r.json()["detail"] == "用户名或密码错误"


def test_login_unknown_user(client):
    r = login(client, username="nobody")
    assert r.status_code == 401
    assert r.json()["detail"] == "用户名或密码错误"



#登录状态的检测
def test_me_with_valid_token(client):
    register(client)
    token = login(client).json()["access_token"]

    r = client.get("/api/auth/me", headers=auth_header(token))
    assert r.status_code == 200
    assert r.json()["username"] == "alice"


def test_me_without_token(client):
    r = client.get("/api/auth/me")
    assert r.status_code == 401
    assert r.json()["detail"] == "未登录"
    assert r.headers["WWW-Authenticate"] == "Bearer"


def test_me_with_tampered_token(client):
    register(client)
    token = login(client).json()["access_token"]

    header, payload, signature = token.split(".")
    first = "A" if signature[0] != "A" else "B"
    bad_token = f"{header}.{payload}.{first}{signature[1:]}"

    r = client.get("/api/auth/me", headers=auth_header(bad_token))
    assert r.status_code == 401


def test_me_with_expired_token(client):
    user_id = register(client).json()["id"]

    expired = jwt.encode(
        {
            "sub": str(user_id),
            "exp": datetime.now(timezone.utc) - timedelta(minutes=1),
        },
        SECRET_KEY,
        algorithm=ALGORITHM,
    )

    r = client.get("/api/auth/me", headers=auth_header(expired))
    assert r.status_code == 401


def test_me_with_deleted_user(client):
    user_id = register(client).json()["id"]
    token = login(client).json()["access_token"]

    # 模拟用户被删除，但 token 还在有效期内
    from app.db import pool

    conn = pool.connection()
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users WHERE id = %s", (user_id,))
        conn.commit()
    finally:
        conn.close()

    r = client.get("/api/auth/me", headers=auth_header(token))
    assert r.status_code == 401


#最终检测
def test_login_username_case_insensitive(client):
    """MySQL 的 utf8mb4_0900_ai_ci 排序规则不区分大小写。"""
    register(client, "Alice")

    r = login(client, "alice")
    assert r.status_code == 200


def test_uses_test_database():
    """防止测试误连开发库。"""
    from app.config import MYSQL_DATABASE

    assert MYSQL_DATABASE == "d100_test"