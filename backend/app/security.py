from pwdlib import PasswordHash

# recommended() 默认 Argon2id，自带随机盐，同一密码每次结果不同
password_hash = PasswordHash.recommended()
#加密
def hash_password(password: str) -> str:
    return password_hash.hash(password)
#验证
def verify_password(password: str, hashed: str) -> bool:
    try:
        return password_hash.verify(password, hashed)
    except Exception:
        return False
#
