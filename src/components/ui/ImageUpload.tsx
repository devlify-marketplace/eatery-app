// src/components/ui/ImageUpload.tsx
// Drag-and-drop image uploader that signs with your server
// then uploads directly to Cloudinary from the browser.
// Used in the admin menu item form.

"use client";

import { useState, useRef, useCallback } from "react";
import Image from "next/image";
import toast from "react-hot-toast";

interface Props {
  value?: string;
  onChange: (url: string) => void;
  folder?: string;
}

export function ImageUpload({ value, onChange, folder = "eatery/menu" }: Props) {
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress]   = useState(0);
  const [dragOver, setDragOver]   = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const upload = useCallback(async (file: File) => {
    if (!file.type.startsWith("image/")) {
      toast.error("Please select an image file");
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast.error("Image must be under 5MB");
      return;
    }

    setUploading(true);
    setProgress(0);

    try {
      // 1. Get signed params from our server
      const sigRes = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folder }),
      });
      const { signature, timestamp, apiKey, cloudName, folder: f } = await sigRes.json();
      if (!sigRes.ok) throw new Error("Failed to get upload signature");

      // 2. Upload directly to Cloudinary
      const formData = new FormData();
      formData.append("file", file);
      formData.append("api_key", apiKey);
      formData.append("timestamp", timestamp);
      formData.append("signature", signature);
      formData.append("folder", f);

      const xhr = new XMLHttpRequest();
      xhr.open("POST", `https://api.cloudinary.com/v1_1/${cloudName}/image/upload`);

      xhr.upload.onprogress = (e) => {
        if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
      };

      const result = await new Promise<any>((resolve, reject) => {
        xhr.onload  = () => resolve(JSON.parse(xhr.responseText));
        xhr.onerror = () => reject(new Error("Upload failed"));
        xhr.send(formData);
      });

      if (result.error) throw new Error(result.error.message);

      // Use the secure_url — already CDN-optimised by Cloudinary
      onChange(result.secure_url);
      toast.success("Image uploaded");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
      setProgress(0);
    }
  }, [folder, onChange]);

  function handleFiles(files: FileList | null) {
    if (files?.[0]) upload(files[0]);
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setDragOver(false);
    handleFiles(e.dataTransfer.files);
  }

  return (
    <div className="space-y-2">
      {/* Preview */}
      {value && (
        <div className="relative h-36 w-full rounded-xl overflow-hidden bg-orange-50 group">
          <Image src={value} alt="Preview" fill className="object-cover" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute top-2 right-2 bg-red-500 text-white rounded-full w-6 h-6 text-xs flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            ×
          </button>
        </div>
      )}

      {/* Drop zone */}
      <div
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={handleDrop}
        onClick={() => !uploading && inputRef.current?.click()}
        className={`border-2 border-dashed rounded-xl p-5 text-center cursor-pointer transition-all ${
          dragOver   ? "border-orange-400 bg-orange-50" :
          uploading  ? "border-gray-200 bg-gray-50 cursor-not-allowed" :
                       "border-gray-200 hover:border-orange-300 hover:bg-orange-50/50"
        }`}
      >
        {uploading ? (
          <div className="space-y-2">
            <div className="w-full bg-gray-200 rounded-full h-1.5">
              <div
                className="bg-orange-500 h-1.5 rounded-full transition-all duration-300"
                style={{ width: `${progress}%` }}
              />
            </div>
            <p className="text-xs text-gray-400">Uploading... {progress}%</p>
          </div>
        ) : (
          <>
            <div className="text-2xl mb-1">🖼️</div>
            <p className="text-sm font-medium text-gray-600">
              {value ? "Replace image" : "Upload image"}
            </p>
            <p className="text-xs text-gray-400 mt-0.5">
              Drag & drop or click · PNG, JPG, WebP · Max 5MB
            </p>
          </>
        )}
      </div>

      {/* Manual URL input fallback */}
      <div className="flex gap-2">
        <input
          type="url"
          placeholder="Or paste Cloudinary URL directly..."
          value={value || ""}
          onChange={(e) => onChange(e.target.value)}
          className="flex-1 border border-gray-200 rounded-xl px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-orange-300 text-gray-500"
        />
      </div>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />
    </div>
  );
}
