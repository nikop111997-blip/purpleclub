
"use client";

import { useRef, useState } from "react";
import {
  Camera,
  ImagePlus,
  Loader2,
  Upload,
  X,
} from "lucide-react";
import { compressProfileImage } from "@/lib/compressProfileImage";


export default function ProfilePhotoBanner({
  image,
  onUploaded,
}) {
  const inputRef = useRef(null);

  const [preview, setPreview] = useState("");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleImageChange(event) {
    const file = event.target.files?.[0];

    if (!file) return;

    setError("");

    let localPreview = "";

    try {
      const compressed = await compressProfileImage(file);

      localPreview = URL.createObjectURL(compressed);
      setPreview(localPreview);
      setUploading(true);

      const formData = new FormData();
      formData.append("image", compressed);

      const response = await fetch(
        "/api/auth/user/profile/photo",
        {
          method: "POST",
          body: formData,
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.message || "Upload failed");
      }

      onUploaded?.(data.image);
      setPreview("");
    } catch (err) {
      setError(err.message || "Unable to upload image");
      setPreview("");
    } finally {
      if (localPreview) URL.revokeObjectURL(localPreview);
      setUploading(false);

      // Allow selecting the same file again.
      event.target.value = "";
    }
  }

  const displayImage = preview || image;

  return (
    <div
      className="relative h-76 overflow-hidden"
      style={{
        background:
          "radial-gradient(120% 140% at 85% 110%, rgba(185,214,59,0.85) 0%, rgba(185,214,59,0) 55%), linear-gradient(135deg, #4B176B 0%, #6a3f9e 100%)",
      }}
    >
      {displayImage ? (
        <img
          src={displayImage}
          alt="Profile"
          className="h-full w-full object-cover"
        />
      ) : (
        <div className="relative flex h-full w-full items-center justify-center">
          <img
            src="/dance.png"
            alt="Purple Club"
            className="h-full w-full object-contain opacity-60"
          />

          <div className="absolute bottom-3 left-1/2 -translate-x-1/2 text-center text-white">
            <p className="text-sm font-semibold">
              Add your profile photo
            </p>
          </div>
        </div>
      )}

      <span className="absolute right-4 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/40 bg-white/20 px-3 py-1 text-xs font-semibold text-white backdrop-blur-md">
        <span className="h-2 w-2 rounded-full bg-[#B9D63B]" />
        Purple member
      </span>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleImageChange}
      />

      <button
        type="button"
        disabled={uploading}
        onClick={() => inputRef.current?.click()}
        className="absolute bottom-3 right-4 inline-flex items-center gap-2 rounded-lg border border-white/30 bg-black/50 px-3 py-2 text-xs font-semibold text-white backdrop-blur-md transition hover:bg-black/70 disabled:opacity-60"
      >
        {uploading ? (
          <>
            <Loader2 size={14} className="animate-spin" />
            Uploading...
          </>
        ) : (
          <>
            <Camera size={14} />
            {image ? "Change photo" : "Upload photo"}
          </>
        )}
      </button>

      {error && (
        <div className="absolute bottom-14 left-3 right-3 flex items-center gap-2 rounded-lg bg-red-600 px-3 py-2 text-xs text-white">
          <X size={14} />
          {error}
        </div>
      )}
    </div>
  );
}
