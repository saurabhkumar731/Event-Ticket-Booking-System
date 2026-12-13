from base64 import b64encode
from io import BytesIO
from pathlib import Path

import pytest
from fastapi import HTTPException
from PIL import Image

from fastapi.testclient import TestClient


def test_uploaded_poster_lifecycle(accounts, app, event):
    admin, member, _ = accounts
    visitor = TestClient(app)
    image = Path("frontend/public/images/jazz.jpg").read_bytes()
    upload = dict(event, poster_upload=b64encode(image).decode())
    url = "https://example.org/poster.jpg"
    assert member.post("/api/events", json=upload).status_code == 403
    for invalid in ["broken", "YWJj"]:
        assert admin.post("/api/events", json=dict(event, poster_upload=invalid)).status_code == 422
    assert admin.post("/api/events", json=dict(upload, poster_url=url)).status_code == 422

    created = admin.post("/api/events", json=upload)
    assert created.status_code == 201
    item = created.json()
    path = f"/api/events/{item['id']}"
    poster = item["poster_url"]
    assert "poster_bytes" not in item and "poster_upload" not in item
    assert visitor.get("/api/discover").json()[0]["poster_url"] == poster
    photo = visitor.get(poster)
    assert photo.headers["content-type"] == "image/jpeg"
    assert photo.content.startswith(b"\xff\xd8")

    assert admin.put(path, json=event).json()["poster_url"] == poster
    assert admin.put(path, json=dict(event, poster_url=url)).json()["poster_url"] == url
    assert visitor.get(poster).status_code == 404
    poster = admin.put(path, json=upload).json()["poster_url"]
    assert admin.delete(path).status_code == 204
    assert visitor.get(poster).status_code == 404


def test_poster_conversion():
    from backend.posters import compress_poster

    photo = Path("frontend/public/images/jazz.jpg").read_bytes()
    assert compress_poster(b64encode(photo).decode()).startswith(b"\xff\xd8")
    for invalid in ["broken", "YWJj"]:
        with pytest.raises(HTTPException) as error:
            compress_poster(invalid)
        assert error.value.status_code == 422


@pytest.mark.parametrize("fmt", ["PNG", "WEBP", "JPEG"])
def test_poster_is_resized_and_metadata_removed(fmt):
    from backend.posters import compress_poster

    raw = BytesIO()
    Image.new("RGB", (1600, 800), "red").save(raw, fmt)
    result = compress_poster(b64encode(raw.getvalue()).decode())
    with Image.open(BytesIO(result)) as photo:
        assert photo.format == "JPEG"
        assert photo.size == (1200, 600)
        assert not photo.getexif()


def test_large_upload_is_rejected():
    from backend.posters import compress_poster

    data = b64encode(bytes(2 * 1024 * 1024 + 1)).decode()
    with pytest.raises(HTTPException, match="2 MB"):
        compress_poster(data)
