"""
app/routers/auth.py — JWT authentication endpoints
"""
from datetime import datetime, timedelta
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer, OAuth2PasswordRequestForm
from jose import JWTError, jwt
from passlib.context import CryptContext
from pydantic import BaseModel
from app.config import settings

router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/auth/login")

# ─── Schemas ─────────────────────────────────────────────────────────────────

class TokenOut(BaseModel):
    access_token: str
    token_type: str = "bearer"
    expires_in: int


class TokenData(BaseModel):
    sub: Optional[str] = None


# ─── Helpers ─────────────────────────────────────────────────────────────────

def create_access_token(data: dict) -> str:
    payload = data.copy()
    expire = datetime.utcnow() + timedelta(minutes=settings.access_token_expire_minutes)
    payload.update({"exp": expire})
    return jwt.encode(payload, settings.secret_key, algorithm=settings.algorithm)


async def get_current_user(token: str = Depends(oauth2_scheme)) -> TokenData:
    credentials_exc = HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail="Could not validate credentials",
        headers={"WWW-Authenticate": "Bearer"},
    )
    try:
        payload = jwt.decode(token, settings.secret_key, algorithms=[settings.algorithm])
        sub: str = payload.get("sub")
        if sub is None:
            raise credentials_exc
        return TokenData(sub=sub)
    except JWTError:
        raise credentials_exc


# ─── Routes ──────────────────────────────────────────────────────────────────

@router.post("/login", response_model=TokenOut)
async def login(form_data: OAuth2PasswordRequestForm = Depends()):
    """
    Authenticate with email + password.
    Demo shortcut: email='demo@relaypoint.io', password='demo' always succeeds.
    """
    is_demo = (
        form_data.username == "demo@relaypoint.io"
        and form_data.password == "demo"
    )
    if not is_demo:
        # TODO: look up real user from DB
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid credentials",
        )

    token = create_access_token({"sub": form_data.username, "role": "manager"})
    return TokenOut(
        access_token=token,
        expires_in=settings.access_token_expire_minutes * 60,
    )


@router.get("/me")
async def me(current_user: TokenData = Depends(get_current_user)):
    return {"email": current_user.sub}
