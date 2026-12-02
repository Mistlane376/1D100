import os

# 关键：必须在导入 app 之前设置，config 只在第一次导入时读取环境变量
os.environ["MYSQL_DATABASE"] = "d100_test"

import pytest
from fastapi.testclient import TestClient

from app.main import app


@pytest.fixture(scope="session")
def client():
    # with 会触发 lifespan → init_db()，在测试库里建表
    with TestClient(app) as c:
        yield c


@pytest.fixture(autouse=True)
def clean_users(client):
    """每个测试开始前清空 users 表，保证测试互不影响。"""
    from app.db import pool

    conn = pool.connection()
    try:
        with conn.cursor() as cur:
            cur.execute("DELETE FROM users")
        conn.commit()
    finally:
        conn.close()