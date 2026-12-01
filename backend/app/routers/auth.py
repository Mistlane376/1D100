from fastapi import APIRouter, Depends, HTTPException, status
from pymysql.err import IntegrityError

from app.db import get_db
from app.schemas import RegisterRequest, UserOut
from app.security import hash_password
#路由设计，自动归类到/api/auth上
router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/register", response_model=UserOut, status_code=201)
def register(body: RegisterRequest, db=Depends(get_db)):
    with db.cursor() as cur:
        # 1. 查重
        cur.execute("SELECT id FROM users WHERE username = %s", (body.username,))
        if cur.fetchone():
            raise HTTPException(status.HTTP_409_CONFLICT, "用户名已被占用")

        # 2. 哈希后入库
        try:
            cur.execute(
                "INSERT INTO users (username, password_hash) VALUES (%s, %s)",
                (body.username, hash_password(body.password)),
            )
            db.commit()
        except IntegrityError as e:
            db.rollback()
            if e.args and e.args[0] == 1062:
                raise HTTPException(status.HTTP_409_CONFLICT, "用户名已被占用")
            raise

        # 3. 只返回安全字段
        cur.execute(
            "SELECT id, username, created_at FROM users WHERE id = %s",
            (cur.lastrowid,),
        )
        return cur.fetchone()