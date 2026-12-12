"use client";

import { useState } from "react";
import Image from "next/image";
import { Newspaper } from "lucide-react";
import { cn } from "@/lib/utils";

interface NewsImageProps {
  src: string | null;
  alt: string;
  className?: string;
  priority?: boolean;
}

/** Article image with a graceful branded fallback (many wire stories have none). */
export default function NewsImage({ src, alt, className, priority }: NewsImageProps) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          "flex h-full w-full items-center justify-center bg-gradient-to-br from-stone-200 via-amber-50 to-stone-300 dark:from-stone-800 dark:via-stone-900 dark:to-stone-800",
          className,
        )}
      >
        <Newspaper className="h-12 w-12 text-stone-400 dark:text-stone-600" aria-hidden />
      </div>
    );
  }
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 400px"
      className={cn("object-cover", className)}
      priority={priority}
      onError={() => setFailed(true)}
    />
  );
}
