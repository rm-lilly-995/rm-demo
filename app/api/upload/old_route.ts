// app/api/upload/route.ts
import { NextResponse } from "next/server";
import path from "path";
import fs from "fs/promises";

export async function POST(req: Request) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File;
    // We get the folder path from the client (e.g., "thumbnails/admin/categories")
    const folder = formData.get("folder") as string || "uploads";

    if (!file) {
      return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
    }

    // 1. Convert File to Buffer
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // 2. Define the absolute path to the 'public' directory
    // This ensures images are accessible via http://localhost:3000/folder/filename
    const uploadDir = path.join(process.cwd(), "public", folder);

    // 3. Ensure the directory exists (recursive: true creates parent folders too)
    await fs.mkdir(uploadDir, { recursive: true });

    // 4. Create a unique filename to prevent overwriting
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const extension = path.extname(file.name);
    const fileName = `${uniqueSuffix}${extension}`;
    const filePath = path.join(uploadDir, fileName);

    // 5. Write the file to the disk
    await fs.writeFile(filePath, buffer);

    // 6. Return the public URL path
    const publicUrl = `/${folder}/${fileName}`;

    return NextResponse.json({ 
      success: true, 
      url: publicUrl 
    });

  } catch (error) {
    console.error("[UPLOAD_ERROR]:", error);
    return NextResponse.json({ error: "Internal Server Error" }, { status: 500 });
  }
}