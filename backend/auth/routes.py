import jwt
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from psycopg2 import errors as pg_errors

from database import get_connection
from models import LoginRequest, RegisterRequest, RegisterResponse, TokenResponse
from security import create_access_token, decode_access_token, hash_password, verify_password

router = APIRouter()
bearer_scheme = HTTPBearer()


@router.post("/register", response_model=RegisterResponse, status_code=status.HTTP_201_CREATED)
def register(payload: RegisterRequest):
    hashed = hash_password(payload.password)
    with get_connection() as conn:
        cur = conn.cursor()
        try:
            cur.execute(
                """
                INSERT INTO users (name, email, password_hash)
                VALUES (%s, %s, %s)
                RETURNING user_id, name, email
                """,
                (payload.name, payload.email, hashed),
            )
            row = cur.fetchone()
            conn.commit()
        except pg_errors.UniqueViolation:
            conn.rollback()
            raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Email already registered")
        finally:
            cur.close()
    return row


@router.post("/login", response_model=TokenResponse)
def login(payload: LoginRequest):
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute(
            "SELECT user_id, password_hash FROM users WHERE email = %s",
            (payload.email,),
        )
        row = cur.fetchone()
        cur.close()

    if row is None or not verify_password(payload.password, row["password_hash"]):
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid email or password")

    token = create_access_token(row["user_id"])
    return TokenResponse(access_token=token)


def get_current_user_id(credentials: HTTPAuthorizationCredentials = Depends(bearer_scheme)) -> int:
    """Dependency for any future route that needs to know 'who is calling this'.

    Not required by the Phase 2 spec, but a JWT nobody ever checks isn't
    really authorization — this is what turns /login's token into something
    other routes can actually enforce.
    """
    try:
        payload = decode_access_token(credentials.credentials)
    except jwt.PyJWTError:
        raise HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Invalid or expired token")
    return int(payload["sub"])


@router.get("/me", response_model=RegisterResponse)
def me(user_id: int = Depends(get_current_user_id)):
    with get_connection() as conn:
        cur = conn.cursor()
        cur.execute("SELECT user_id, name, email FROM users WHERE user_id = %s", (user_id,))
        row = cur.fetchone()
        cur.close()

    if row is None:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="User not found")
    return row
