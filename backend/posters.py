"""Keep uploaded photos out of event list responses."""
from base64 import b64decode
from hashlib import sha256
from io import BytesIO

from fastapi import HTTPException
from PIL import Image, ImageOps


def compress_poster(encoded: str) -> bytes:
    try:
        data = b64decode(encoded, validate=True)
        if len(data) > 2 * 1024 * 1024:
            raise HTTPException(422, "Choose a photo up to 2 MB.")
        with Image.open(BytesIO(data), formats=("JPEG", "PNG", "WEBP")) as image:
            if image.width * image.height > 20000000 or getattr(image, "is_animated", False):
                raise HTTPException(422, "Choose a still photo up to 20 megapixels.")
            image.thumbnail((1200, 1200))
            photo = ImageOps.exif_transpose(image).convert("RGB")
            output = BytesIO()
            photo.save(output, "JPEG", quality=85)
            return output.getvalue()
    except (ValueError, OSError, SyntaxError, Image.DecompressionBombError) as exc:
        raise HTTPException(422, "Choose a valid JPEG, PNG or WebP photo.") from exc


def event_fields(event, event_id):
    fields = event.model_dump(exclude_unset=True)
    fields.update(currency="INR", code_key=event.code.casefold())
    if event.poster_upload is not None:
        if event.poster_url:
            raise HTTPException(422, "Choose either a URL or a photo.")
        photo = compress_poster(event.poster_upload)
        version = sha256(photo).hexdigest()[:16]
        fields.update(poster_bytes=photo, poster_url=f"/api/posters/{event_id}?v={version}")
    elif "poster_url" in fields:
        fields["poster_bytes"] = None
    return fields
