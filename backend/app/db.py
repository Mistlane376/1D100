import pymysql
from dbutils.pooled_db import PooledDB
from pymysql.cursors import DictCursor

from app.config import (
    MYSQL_DATABASE,
    MYSQL_HOST,
    MYSQL_PASSWORD,
    MYSQL_PORT,
    MYSQL_USER,
)

# 连接池：进程内复用连接，conn.close() 是“归还”而不是真正断开
pool = PooledDB(
    creator=pymysql,
    maxconnections=10,
    mincached=1,
    maxcached=5,
    blocking=True,
    ping=1,                     # 借出时检查连接是否存活
    host=MYSQL_HOST,
    port=MYSQL_PORT,
    user=MYSQL_USER,
    password=MYSQL_PASSWORD,
    database=MYSQL_DATABASE,
    charset="utf8mb4",
    cursorclass=DictCursor,     # 查询结果直接是 dict
    autocommit=False,
)


def get_db():
    """每个请求借一个连接，结束后归还。"""
    conn = pool.connection()
    try:
        yield conn
    finally:
        conn.rollback()         # 兜底：未提交的写入被回滚
        conn.close()


def init_db() -> None:
    """启动时建表，可重复执行。"""
    conn = pool.connection()
    try:
        with conn.cursor() as cur:
            cur.execute(
                #初始化数据库的代码
                """
                CREATE TABLE IF NOT EXISTS users (
                    id            BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
                    username      VARCHAR(32) NOT NULL,
                    password_hash VARCHAR(255) NOT NULL,
                    created_at    DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
                    PRIMARY KEY (id),
                    UNIQUE KEY uk_users_username (username)
                ) ENGINE=InnoDB
                  DEFAULT CHARSET=utf8mb4
                  COLLATE=utf8mb4_0900_ai_ci
                """
            )
        conn.commit()
    finally:
        conn.close()

