"use server";

import supabase from "@/lib/supabase";

export async function uploadHeroImage(formData: FormData) {
  try {
    const file = formData.get("file") as File | null; // ← cast to File

    if (!file) return { success: false, error: "No file provided" };

    if (file.size > 5 * 1024 * 1024) {
      return { success: false, error: "File exceeds 5MB" };
    }

    const arrayBuffer = await file.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    const ext = file.name.split(".").pop();
    const fileName = `hero/${Date.now()}-${Math.random().toString(36).slice(2)}.${ext}`;

    const uploadOptions: Record<string, unknown> = {
      upsert: false,
    };

    if (file.type) {
      uploadOptions.contentType = file.type;
    }

    const { data, error } = await supabase.storage
      .from("hp_categories")
      .upload(fileName, buffer, uploadOptions);

    if (error) {
      console.error("Supabase upload error:", error);
      return { success: false, error: error.message };
    }

    const { data: urlData } = supabase.storage
      .from("hp_categories")
      .getPublicUrl(data.path);

    return { success: true, url: urlData.publicUrl };

  } catch (err) {
    console.error("Hero upload error:", err);
    return { success: false, error: err instanceof Error ? err.message : "Unknown error" };
  }
}