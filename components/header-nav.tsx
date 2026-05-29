"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const HIDE_SUBMIT_ON = ["/about"];

export function HeaderNav() {
  const pathname = usePathname();
  const showSubmit = !HIDE_SUBMIT_ON.includes(pathname);

  if (!showSubmit) return null;

  return (
    <Link
      href="/submit"
      className="text-sm font-medium text-stone-700 hover:text-stone-900 transition-colors"
    >
      Submit project
    </Link>
  );
}