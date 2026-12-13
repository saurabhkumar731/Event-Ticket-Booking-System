import hashlib
from typing import Annotated

from fastapi.security import HTTPBearer
from pydantic import BaseModel, Field, StringConstraints

bearer = HTTPBearer(auto_error=False)


class Credentials(BaseModel):
    email: str = Field(pattern=r"^[^\s@]+@[^\s@]+\.[^\s@]+$", max_length=254)
    password: str = Field(min_length=8, max_length=256)


class Registration(Credentials):
    name: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]


def token_digest(token):
    return hashlib.sha256(token.encode()).hexdigest()
