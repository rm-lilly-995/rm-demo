export async function uploadEditorImage(
  file: File,
  options?: { folder?: string; tag?: string }
): Promise<string> {
  if (!file.type.startsWith("image/")) {
    throw new Error("Only image files are allowed");
  }

  const maxBytes = 2 * 1024 * 1024;
  if (file.size > maxBytes) {
    throw new Error("Image must be under 2MB");
  }

  const formData = new FormData();
  formData.append("file", file);
  formData.append("folder", options?.folder ?? "products/content");
  if (options?.tag) {
    formData.append("tag", options.tag);
  }

  const response = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    throw new Error(
      (errorData as { error?: string }).error || "Image upload failed"
    );
  }

  const data = (await response.json()) as { url?: string };
  if (!data.url) {
    throw new Error("Upload succeeded but no URL returned");
  }

  return data.url;
}
