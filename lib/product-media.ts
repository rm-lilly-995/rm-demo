export type ProductMediaKind = "image" | "gif" | "video";

export function getProductMediaKind(url: string): ProductMediaKind {
  const path = url.split("?")[0].toLowerCase();

  if (/\.(mp4|webm|mov|ogg|m4v)$/.test(path)) {
    return "video";
  }

  if (/\.gif$/.test(path)) {
    return "gif";
  }

  return "image";
}

export function isProductVideo(url: string): boolean {
  return getProductMediaKind(url) === "video";
}

export function isProductGif(url: string): boolean {
  return getProductMediaKind(url) === "gif";
}

export const PRODUCT_MEDIA_ACCEPT = "image/*,video/*";

export const PRODUCT_IMAGE_MAX_BYTES = 5 * 1024 * 1024;
export const PRODUCT_VIDEO_GIF_MAX_BYTES = 20 * 1024 * 1024;

export function isAllowedProductMediaFile(file: File): boolean {
  return file.type.startsWith("image/") || file.type.startsWith("video/");
}

export function getProductMediaMaxBytes(file: File): number {
  const isGif = file.type === "image/gif";
  return file.type.startsWith("video/") || isGif
    ? PRODUCT_VIDEO_GIF_MAX_BYTES
    : PRODUCT_IMAGE_MAX_BYTES;
}
