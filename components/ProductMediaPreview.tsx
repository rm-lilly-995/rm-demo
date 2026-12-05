"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { cn } from "@/lib/utils";
import { getProductMediaKind } from "@/lib/product-media";

type ProductMediaPreviewProps = {
  url: string;
  alt?: string;
  className?: string;
  videoClassName?: string;
  imageClassName?: string;
  priority?: boolean;
  autoPlay?: boolean;
  controls?: boolean;
};

export function ProductMediaPreview({
  url,
  alt = "Product media",
  className,
  videoClassName,
  imageClassName,
  priority = false,
  autoPlay = false,
  controls = false,
}: ProductMediaPreviewProps) {
  const kind = getProductMediaKind(url);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video || kind !== "video") return;

    if (autoPlay) {
      void video.play().catch(() => {
        // Ignore autoplay block in some browsers; muted is set.
      });
    } else {
      video.pause();
      video.currentTime = 0;
    }
  }, [autoPlay, kind]);

  if (kind === "video") {
    return (
      <video
        ref={videoRef}
        src={url}
        className={cn("object-cover w-full h-full", videoClassName, className)}
        muted
        playsInline
        loop
        autoPlay={autoPlay}
        controls={controls}
      />
    );
  }

  return (
    <Image
      src={url}
      alt={alt}
      fill
      priority={priority}
      unoptimized={kind === "gif"}
      className={cn("object-cover", imageClassName, className)}
    />
  );
}
