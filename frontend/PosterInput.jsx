import React, { useState, useEffect } from "react";

export function readPoster(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result.split(",")[1]);
    reader.onerror = () => reject(new Error("Could not read this photo."));
    reader.readAsDataURL(file);
  });
}

export function PosterInput({ existing = "" }) {
  const uploaded = existing?.startsWith("/api/posters/");
  const [mode, setMode] = useState(uploaded ? "upload" : "url");
  const [link, setLink] = useState(uploaded ? "" : existing || "");
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  useEffect(() => {
    if (!file) {
      setPreview("");
      return;
    }
    const url = URL.createObjectURL(file);
    setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);

  function selectFile(e) {
    const input = e.currentTarget;
    const photo = input.files[0];
    const message =
      photo &&
      (!["image/jpeg", "image/png", "image/webp"].includes(photo.type) ||
        photo.size > 2 * 1024 * 1024)
        ? "Select a JPEG, PNG or WebP file up to 2 MB."
        : "";
    input.setCustomValidity(message);
    setError(message);
    setFile(message ? null : photo);
  }

  const source =
    mode === "url"
      ? link.startsWith("https://")
        ? link
        : ""
      : preview || (uploaded ? existing : "");
  return (
    <fieldset className="sm:col-span-2 min-w-0">
      <legend className="font-bold">Event poster (optional)</legend>
      <div className="chips">
        <button
          type="button"
          aria-pressed={mode === "url"}
          onClick={() => {
            setMode("url");
            setFile(null);
            setError("");
          }}
        >
          Paste URL
        </button>
        <button
          type="button"
          aria-pressed={mode === "upload"}
          onClick={() => setMode("upload")}
        >
          Upload photo
        </button>
      </div>
      <div className="flex flex-wrap items-center gap-4">
        {mode === "url" ? (
          <label className="flex-1 min-w-0">
            Poster URL
            <input
              type="url"
              name="poster_url"
              pattern="https://.+"
              placeholder="https://…"
              value={link}
              onChange={(e) => setLink(e.target.value)}
            />
          </label>
        ) : (
          <label className="flex-1 min-w-0">
            Poster file
            <input
              type="file"
              name="poster_file"
              accept="image/jpeg,image/png,image/webp"
              required={!uploaded}
              onChange={selectFile}
            />
            <small>
              JPEG, PNG or WebP · Up to 2 MB
              {uploaded ? " · Leave empty to keep this photo" : ""}
            </small>
          </label>
        )}
        {source && (
          <img
            key={source}
            src={source}
            referrerPolicy="no-referrer"
            alt="Poster preview"
            className="h-24 w-36 rounded-xl object-cover"
          />
        )}
      </div>
      {error && <p role="alert">{error}</p>}
      {(source || existing || error) && (
        <button
          className="link"
          type="button"
          onClick={() => {
            setMode("url");
            setLink("");
            setFile(null);
            setError("");
          }}
        >
          Remove poster
        </button>
      )}
    </fieldset>
  );
}
