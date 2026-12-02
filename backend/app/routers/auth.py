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

from app.config import ACCESS_TOKEN_EXPIRE_MINUTES
from app.schemas import LoginRequest, LoginResponse
from app.security import create_access_token, verify_password


@router.post("/login", response_model=LoginResponse)
def login(body: LoginRequest, db=Depends(get_db)):
    with db.cursor() as cur:
        cur.execute(
            "SELECT id, username, password_hash, created_at FROM users WHERE username = %s",
            (body.username,),
        )
        user = cur.fetchone()

    # 用户不存在和密码错误用同一句提示，防止枚举用户名
    if user is None or not verify_password(body.password, user["password_hash"]):
        raise HTTPException(status.HTTP_401_UNAUTHORIZED, "用户名或密码错误")

    token = create_access_token(user["id"])
    return {
        "access_token": token,
        "token_type": "bearer",
        "expires_in": ACCESS_TOKEN_EXPIRE_MINUTES * 60,
        "user": {
            "id": user["id"],
            "username": user["username"],
            "created_at": user["created_at"],
        },
    }

from app.deps import get_current_user

@router.get("/me", response_model=UserOut)
def me(current_user=Depends(get_current_user)):
    return current_user