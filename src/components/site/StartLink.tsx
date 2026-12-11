"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

/** "Get Started" link: phones go straight into the owner mobile app (/m/welcome: splash, login, then the app),
    larger screens keep the desktop sign-up flow. */
export function StartLink({ href = "/sign-up", onClick, ...rest }: React.ComponentProps<typeof Link> & { href?: string }) {
  const router = useRouter();
  return (
    <Link
      href={href}
      {...rest}
      onClick={(e) => {
        onClick?.(e);
        if (!e.defaultPrevented && window.matchMedia("(max-width: 767px)").matches) {
          e.preventDefault();
          router.push("/m/welcome");
        }
      }}
    />
  );
}
