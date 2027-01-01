"use client";

import { useOnboarding } from "@/lib/onboarding/store";
import { useProfilePhoto } from "@/lib/profile/photo";
import { Person } from "./kit";

/** The signed-in person's picture: their own photo, else the sample portrait for the demo account, else initials. */
export function Me({ size = 38, ring }: { size?: number; ring?: "yellow" | "white" }) {
  const photo = useProfilePhoto();
  const name = useOnboarding().state.account?.name ?? "Ameen M.";
  if (!photo) return <Person id={name.startsWith("Ameen") ? "ameen" : undefined} name={name} size={size} ring={ring} />;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={photo} alt="Your profile photo" style={{ width: size, height: size, boxShadow: ring && `0 0 0 5px ${ring === "white" ? "#fff" : "#fac02e"}` }} className="shrink-0 rounded-full object-cover" />
  );
}
