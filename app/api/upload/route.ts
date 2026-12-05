export const runtime = 'nodejs';

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// Environment-driven configuration (server-side envs preferred)
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL || process.env.SUPABASE_URL || "";
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_KEY || "";
const SUPABASE_BUCKET = process.env.SUPABASE_BUCKET || "hp_categories";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

function sanitizeTag(t: unknown): string | null {
  if (t === undefined || t === null) return null;
  return String(t)
    .toLowerCase()
    .trim()
    .replace(/\s+/g, "-")
    .replace(/[^a-z0-9\-_.]/g, "")
    .replace(/-+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export async function GET() {
  try {
    return NextResponse.json({ ok: true, message: "upload route reachable" });
  } catch (err) {
    return NextResponse.json({ ok: false, error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const folderRaw = formData.get("folder") || "products";
    const tagRaw = formData.get("tag") || formData.get("id");
    const categoryRaw = formData.get("category");
    const subcategoryRaw = formData.get("subcategory");

    function formValueToString(v: unknown): string | undefined {
      if (v === undefined || v === null) return undefined;
      if (typeof v === "string") return v;
      if (typeof v === "number" || typeof v === "boolean") return String(v);
      // Ignore File/Blob values
      if (typeof Blob !== "undefined" && v instanceof Blob) return undefined;
      try {
        return String(v);
      } catch {
        return undefined;
      }
    }

    // Accept product identifier from multiple possible fields to be robust
    const candidateTag = formValueToString(tagRaw) || formValueToString(formData.get("productId")) || formValueToString(formData.get("product")) || formValueToString(formData.get("id"));

    // If uploading review images, ensure the user is authenticated and actually purchased the product.
    const folder = String(folderRaw).replace(/^\/+|\/+$/g, "");
    const rawTag = candidateTag;
    if (folder === "product-reviews") {
      const session = await auth();
      if (!session?.user?.id) {
        return NextResponse.json({ error: "Authentication required for review image uploads." }, { status: 401 });
      }

      if (!rawTag) {
        return NextResponse.json({ error: "Missing product identifier for review upload." }, { status: 400 });
      }

      const purchased = await prisma.orderItem.findFirst({
        where: {
          productId: rawTag,
          order: {
            userId: session.user.id,
            status: "SUCCESS",
          },
        },
      });

      if (!purchased) {
        return NextResponse.json({ error: "Only customers who purchased this product may upload review images." }, { status: 403 });
      }
    }

    if (!file) {
      console.error("No file provided in upload request");
      return NextResponse.json({ error: "No file provided" }, { status: 400 });
    }

    if (!(file instanceof Blob)) {
      console.error("Upload file is not a Blob/File", typeof file, file);
      return NextResponse.json({ error: "Invalid file upload" }, { status: 400 });
    }

    type UploadFile = Blob & { name?: string; type?: string };
    const uploadFile = file as UploadFile;
    if (typeof uploadFile?.arrayBuffer !== "function") {
      console.error("Uploaded value is not a File/Blob", uploadFile);
      return NextResponse.json({ error: "Invalid file" }, { status: 400 });
    }

    const arrayBuffer = await uploadFile.arrayBuffer();
    const size = arrayBuffer?.byteLength ?? 0;
    const ext = String(uploadFile.name || "").split(".").pop()?.toLowerCase() || "bin";
    const mimeMap: Record<string, string> = {
      mp4: "video/mp4",
      webm: "video/webm",
      mov: "video/quicktime",
      ogg: "video/ogg",
      ogv: "video/ogg",
      m4v: "video/x-m4v",
      gif: "image/gif",
      png: "image/png",
      jpg: "image/jpeg",
      jpeg: "image/jpeg",
      svg: "image/svg+xml",
      bmp: "image/bmp",
      jpeg2000: "image/jp2",
    };

    let contentType = uploadFile.type?.trim() || "";
    if (!contentType || contentType.startsWith("text/plain") || contentType === "application/octet-stream") {
      if (mimeMap[ext]) {
        contentType = mimeMap[ext];
      }
    }

    const isVideo = contentType.startsWith("video/");
    const defaultMax = isVideo
      ? 20 * 1024 * 1024
      : 5 * 1024 * 1024;
    const MAX_BYTES = Number(process.env.MAX_UPLOAD_BYTES || defaultMax);
    if (size > MAX_BYTES) {
      console.error(`File size exceeds limit: ${size} bytes`);
      return NextResponse.json({ error: `File exceeds ${MAX_BYTES} bytes limit` }, { status: 400 });
    }

    const buffer = Buffer.from(arrayBuffer);

    // Build hierarchical path if category/subcategory provided
    const parts: string[] = [folder];
    if (categoryRaw) parts.push(sanitizeTag(categoryRaw) || "");
    if (subcategoryRaw) parts.push(sanitizeTag(subcategoryRaw) || "");
    const sanitizedTag = sanitizeTag(rawTag) || undefined;
    const base = sanitizedTag || Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
    const fileName = `${parts.filter(Boolean).join('/')}/${base}-${Date.now().toString(36)}.${ext}`;

    console.log(`upload route: bucket=${SUPABASE_BUCKET} file=${fileName} size=${size} contentType=${contentType || 'unknown'}`);

    const uploadOptions: Record<string, unknown> = {
      upsert: false,
    };
    if (contentType && !contentType.startsWith("text/plain")) {
      uploadOptions.contentType = contentType;
    }

    const { data, error } = await supabase.storage
      .from(SUPABASE_BUCKET)
      .upload(fileName, buffer, uploadOptions);

    if (error) {
      console.error("Supabase upload error:", error);
      return NextResponse.json({ error: error.message || 'upload error', details: error }, { status: 500 });
    }

    if (!data || !data.path) {
      console.error("Supabase returned no path", data);
      return NextResponse.json({ error: "Upload succeeded but no path returned", details: data }, { status: 500 });
    }

    const publicRes = supabase.storage.from(SUPABASE_BUCKET).getPublicUrl(data.path);
    const publicUrl = publicRes?.data?.publicUrl;
    if (!publicUrl) {
      console.error('Could not generate public URL', publicRes);
      return NextResponse.json({ error: 'Could not generate public URL', details: publicRes }, { status: 500 });
    }

    return NextResponse.json({ url: publicUrl, path: data.path, filename: fileName });
  } catch (err) {
    console.error('Upload route error:', err);
    return NextResponse.json({ error: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}
