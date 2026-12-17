"use client";

import { useEffect, useState } from "react";

/** Profile photo, kept on this device (demo: no backend upload yet). */
const KEY = "cafco.photo";
const EVT = "cafco-photo";

export function useProfilePhoto() {
  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    const read = () => setPhoto(localStorage.getItem(KEY));
    read();
    window.addEventListener(EVT, read);
    window.addEventListener("storage", read);
    return () => {
      window.removeEventListener(EVT, read);
      window.removeEventListener("storage", read);
    };
  }, []);
  return photo;
}

export function clearProfilePhoto() {
  localStorage.removeItem(KEY);
  window.dispatchEvent(new Event(EVT));
}

/** Crops the picked image to a centred square, shrinks it to 320px and saves it. */
export async function saveProfilePhoto(file: File): Promise<void> {
  if (!file.type.startsWith("image/")) throw new Error("Please pick an image file (JPG, PNG or WebP).");
  if (file.size > 15 * 1024 * 1024) throw new Error("That image is too big. Pick one under 15 MB.");
  const url = URL.createObjectURL(file);
  try {
    const img = await new Promise<HTMLImageElement>((res, rej) => {
      const i = new window.Image();
      i.onload = () => res(i);
      i.onerror = () => rej(new Error("Couldn't read that image. Try another one."));
      i.src = url;
    });
    const side = Math.min(img.naturalWidth, img.naturalHeight);
    const size = 320;
    const c = document.createElement("canvas");
    c.width = c.height = size;
    c.getContext("2d")!.drawImage(img, (img.naturalWidth - side) / 2, (img.naturalHeight - side) / 2, side, side, 0, 0, size, size);
    localStorage.setItem(KEY, c.toDataURL("image/jpeg", 0.86));
    window.dispatchEvent(new Event(EVT));
  } finally {
    URL.revokeObjectURL(url);
  }
}
