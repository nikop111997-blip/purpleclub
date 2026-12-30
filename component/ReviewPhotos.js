"use client";

import { useEffect, useRef, useState } from "react";
import { ImagePlus, Loader2, RotateCcw, X } from "lucide-react";

const MAX_PHOTOS = 5;
const MAX_BYTES = 3 * 1024 * 1024;
const TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_TAGS = ["Community", "Fun", "Activity", "Meditation", "Dance", "Running"];

// Large phone photos are resized until they fit under 3 MB.
async function shrink(file) {
  if (file.size <= MAX_BYTES) return file;

  const image = await createImageBitmap(file);

  for (const [maxSide, quality] of [[2000, 0.85], [1600, 0.8], [1200, 0.75]]) {
    const scale = Math.min(1, maxSide / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(image.width * scale);
    canvas.height = Math.round(image.height * scale);

    const context = canvas.getContext("2d");
    context.fillStyle = "#fff";
    context.fillRect(0, 0, canvas.width, canvas.height);
    context.drawImage(image, 0, 0, canvas.width, canvas.height);

    const blob = await new Promise((resolve) =>
      canvas.toBlob(resolve, "image/jpeg", quality)
    );
    if (blob && blob.size <= MAX_BYTES) return blob;
  }

  throw new Error("Resize failed");
}

export function useReviewPhotos() {
  // null means saved photos are not loaded, so saving will leave them untouched.
  const [photos, setPhotos] = useState(null);
  const requests = useRef(new Map());

  function abortAll() {
    requests.current.forEach((xhr) => xhr.abort());
    requests.current.clear();
  }

  useEffect(() => abortAll, []);

  function update(key, changes) {
    setPhotos(
      (list) =>
        list && list.map((p) => (p.key === key ? { ...p, ...changes } : p))
    );
  }

  async function upload(attendanceId, key, file) {
    update(key, { status: "uploading", progress: 0, error: "" });
    const xhr = new XMLHttpRequest();
    requests.current.set(key, xhr);

    try {
      const blob = await shrink(file);
      // The photo may have been removed while it was being resized.
      if (requests.current.get(key) !== xhr) return;

      const form = new FormData();
      form.append("attendanceId", attendanceId);
      form.append("photo", blob, file.name);

      // XMLHttpRequest is used because fetch cannot report upload progress.
      xhr.upload.onprogress = (event) => {
        if (!event.lengthComputable) return;
        // Hold at 99% until the server confirms the photo is saved.
        update(key, {
          progress: Math.min(99, Math.round((event.loaded / event.total) * 100)),
        });
      };

      xhr.onload = () => {
        requests.current.delete(key);
        let data = null;
        try {
          data = JSON.parse(xhr.responseText);
        } catch {}

        if (xhr.status >= 200 && xhr.status < 300 && data?.success) {
          update(key, { status: "done", progress: 100, id: data.photo.id });
        } else {
          update(key, { status: "error", error: data?.message || "Upload failed." });
        }
      };

      xhr.onerror = () => {
        requests.current.delete(key);
        update(key, { status: "error", error: "Network error." });
      };

      xhr.open("POST", "/api/review-photos");
      xhr.withCredentials = true;
      xhr.send(form);
    } catch {
      requests.current.delete(key);
      update(key, { status: "error", error: "Could not process this photo." });
    }
  }

  return {
    photos,

    reset() {
      abortAll();
      setPhotos(null);
    },

    load(saved) {
      setPhotos(
        (saved || []).map((p) => ({
          key: p.id,
          id: p.id,
          preview: p.url,
          tag: p.tag || "",
          status: "done",
          saved: true,
        }))
      );
    },

    add(attendanceId, files) {
      const valid = files
        .filter((file) => TYPES.includes(file.type))
        .slice(0, MAX_PHOTOS - (photos?.length || 0));

      const items = valid.map((file) => ({
        key: `${Date.now()}-${Math.random()}`,
        file,
        preview: URL.createObjectURL(file),
        tag: "",
        status: "uploading",
        progress: 0,
      }));

      setPhotos((list) => [...(list || []), ...items]);
      items.forEach((item) => upload(attendanceId, item.key, item.file));

      return valid.length === files.length;
    },

    retry(attendanceId, photo) {
      upload(attendanceId, photo.key, photo.file);
    },

    setTag(photo, tag) {
      update(photo.key, { tag });
    },

    remove(photo) {
      requests.current.get(photo.key)?.abort();
      requests.current.delete(photo.key);
      setPhotos((list) => list && list.filter((p) => p.key !== photo.key));

      // Saved photos are deleted by the server when the review is saved.
      if (photo.id && !photo.saved) {
        fetch(`/api/review-photos/${photo.id}`, { method: "DELETE" }).catch(() => {});
      }
    },

    markSaved() {
      setPhotos((list) => list && list.map((p) => ({ ...p, saved: true })));
    },
  };
}

export default function ReviewPhotos({ attendanceId, upload, disabled }) {
  const [notice, setNotice] = useState("");
  const { photos } = upload;

  if (!photos) return null;

  return (
    <div>
      <p className="mb-3 text-sm font-semibold text-[#30243a]">
        Add photos
        <span className="ml-1 font-normal text-[#9a90a1]">
          ({photos.length}/{MAX_PHOTOS}, up to 3 MB each)
        </span>
      </p>

      <div className="grid grid-cols-3 items-start gap-2 sm:grid-cols-5">
        {photos.map((photo, index) => (
          <div key={photo.key} className="min-w-0">
            <div className="relative aspect-square overflow-hidden rounded-xl border border-[#e9e3ee] bg-[#f5f2f7]">
              <img
                src={photo.preview}
                alt={photo.tag ? `${photo.tag} photo` : `Review photo ${index + 1}`}
                className="h-full w-full object-cover"
              />

              {photo.status === "uploading" && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-[#24112f]/60 p-2 text-white">
                  <Loader2 size={16} className="animate-spin" />
                  <span className="text-xs font-semibold">{photo.progress}%</span>
                  <div
                    role="progressbar"
                    aria-label={`Uploading photo ${index + 1}`}
                    aria-valuenow={photo.progress}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    className="h-1.5 w-full overflow-hidden rounded-full bg-white/30"
                  >
                    <div
                      className="h-full bg-[#B9D63B] transition-all"
                      style={{ width: `${photo.progress}%` }}
                    />
                  </div>
                </div>
              )}

              {photo.status === "error" && (
                <button
                  type="button"
                  disabled={disabled}
                  onClick={() => upload.retry(attendanceId, photo)}
                  title={photo.error}
                  className="absolute inset-0 flex flex-col items-center justify-center gap-1 bg-red-900/75 p-1 text-center text-[10px] text-white"
                >
                  <RotateCcw size={16} />
                  {photo.error}
                </button>
              )}

              <button
                type="button"
                disabled={disabled}
                onClick={() => upload.remove(photo)}
                aria-label={`Remove photo ${index + 1}`}
                className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white disabled:opacity-50"
              >
                <X size={12} />
              </button>
            </div>

            <select
              value={photo.tag}
              disabled={disabled}
              onChange={(event) => upload.setTag(photo, event.target.value)}
              aria-label={`Tag for photo ${index + 1}`}
              className="mt-1 w-full rounded-lg border border-[#e9e3ee] bg-white px-1 py-1 text-xs text-[#6a3f9e]"
            >
              <option value="">Add tag</option>
              {PHOTO_TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>
        ))}

        {photos.length < MAX_PHOTOS && (
          <label className="flex aspect-square cursor-pointer flex-col items-center justify-center gap-1 rounded-xl border border-dashed border-[#bca8d1] text-xs font-medium text-[#6a3f9e] hover:bg-[#f7f3fa]">
            <ImagePlus size={20} />
            Add
            <input
              type="file"
              accept={TYPES.join(",")}
              multiple
              disabled={disabled}
              className="sr-only"
              onChange={(event) => {
                const all = upload.add(attendanceId, Array.from(event.target.files));
                setNotice(all ? "" : "Only 5 photos (JPG, PNG or WEBP) can be added.");
                event.target.value = "";
              }}
            />
          </label>
        )}
      </div>

      {notice && <p className="mt-2 text-xs text-red-700">{notice}</p>}
    </div>
  );
}