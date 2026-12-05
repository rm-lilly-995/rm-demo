"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Star, Upload, X, Loader2 } from "lucide-react";
import { submitReview } from "./actions";
import { Session } from "next-auth";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

interface ReviewFormProps {
  productId: string;
  session: Session | null;
  hasPurchased: boolean;
}

interface UploadedImage {
  url: string;
  preview: string;
  name: string;
}

export default function ReviewForm({ productId, session, hasPurchased }: ReviewFormProps) {
  const router = useRouter();
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [uploadedImages, setUploadedImages] = useState<UploadedImage[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitSuccess, setSubmitSuccess] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (submitSuccess) {
      setComment("");
      setRating(5);
      setUploadedImages([]);
      router.refresh();
    }
  }, [submitSuccess, router]);

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files?.length) return;

    const selectedFiles = Array.from(files).slice(0, 3 - uploadedImages.length);
    if (selectedFiles.length === 0) {
      setUploadError("You can upload up to 3 review images.");
      return;
    }

    setUploadError(null);
    setIsUploading(true);

    try {
      const results = await Promise.all(
        selectedFiles.map(async (file) => {
          const formData = new FormData();
          formData.append("file", file);
          formData.append("folder", "product-reviews");
          formData.append("tag", productId);

          const response = await fetch("/api/upload", {
            method: "POST",
            body: formData,
          });

          const data = await response.json();
          if (!response.ok || !data.url) {
            throw new Error(data?.error || "Upload failed");
          }

          return {
            url: data.url as string,
            preview: URL.createObjectURL(file),
            name: file.name,
          };
        })
      );

      setUploadedImages((current) => [...current, ...results].slice(0, 3));
    } catch (error) {
      console.error(error);
      setUploadError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsUploading(false);
      if (event.target) {
        event.target.value = "";
      }
    }
  };

  const removeImage = (url: string) => {
    setUploadedImages((images) => images.filter((image) => image.url !== url));
  };

  const imageUrlInputs = uploadedImages.map((image, index) => (
    <input key={index} type="hidden" name="imageUrls" value={image.url} />
  ));

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSubmitError(null);
    setSubmitSuccess(false);

    if (!comment.trim()) {
      setSubmitError("Please enter your review before submitting.");
      return;
    }

    setIsSubmitting(true);
    setIsUploading(true);

    const payload = {
      productId,
      rating,
      comment: comment.trim(),
      imageUrls: uploadedImages.map((image) => image.url),
    };

    try {
      const result = await submitReview(payload);
      if (result?.error) {
        setSubmitError(result.error);
        return;
      }
      setSubmitSuccess(true);
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : String(error));
    } finally {
      setIsSubmitting(false);
      setIsUploading(false);
    }
  };

  if (!session) {
    return
  }
  // if (!session) {
  //   return (
  //     <div className="p-8 bg-(--gv-vellum) rounded-[2rem] border border-(--gv-border) text-center shadow-[0_25px_60px_-25px_rgba(43,20,32,0.25)]">
  //       <Upload className="mx-auto mb-4 text-(--gv-muted)" size={28} />
  //       <p className="text-sm font-bold uppercase tracking-[0.22em] text-(--gv-ink) mb-3">Login to leave a review</p>
  //       <p className="text-xs text-(--gv-muted) mb-6">You must be signed in to submit a product review.</p>
  //       <Link href="/login" className="inline-flex items-center justify-center rounded-full border border-(--gv-lacquer) bg-(--gv-lacquer) px-6 py-2 text-xs font-black uppercase text-(--gv-vellum) transition hover:bg-(--gv-lacquer-hover)">
  //         Sign In
  //       </Link>
  //     </div>
  //   );
  // }

  // if (!hasPurchased) {
  //   return (
  //     <div className="p-8 bg-(--gv-vellum) rounded-[2rem] border border-(--gv-border) text-center shadow-[0_25px_60px_-25px_rgba(43,20,32,0.25)]">
  //       <Upload className="mx-auto mb-4 text-(--gv-muted)" size={28} />
  //       <p className="text-sm font-bold uppercase tracking-[0.22em] text-(--gv-ink) mb-3">Purchase required to review</p>
  //       <p className="text-xs text-(--gv-muted) mb-6">Only customers who purchased this product can submit a review.</p>
  //       <Link href="/orders" className="inline-flex items-center justify-center rounded-full border border-(--gv-ink) bg-(--gv-vellum) px-6 py-2 text-xs font-black uppercase text-(--gv-ink) transition hover:bg-(--gv-border)">
  //         View Your Orders
  //       </Link>
  //     </div>
  //   );
  // }

  return (
    <form onSubmit={handleSubmit} className="p-8 bg-(--gv-vellum) rounded-[2rem] border border-(--gv-border) space-y-6 shadow-[0_25px_80px_-40px_rgba(43,20,32,0.22)]">
      <input type="hidden" name="productId" value={productId} />
      <input type="hidden" name="rating" value={rating} />
      {imageUrlInputs}

      <div className="flex flex-col gap-3">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs uppercase tracking-[0.24em] font-bold text-(--gv-muted)">Your Rating</p>
            <p className="text-sm font-semibold text-(--gv-ink)">Select star rating</p>
          </div>
          <div className="flex gap-1">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                aria-label={`${star} star`}
                onClick={() => setRating(star)}
                className={star <= rating ? "text-(--gv-lacquer)" : "text-(--gv-border) hover:text-(--gv-lacquer)"}
              >
                <Star size={20} />
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-3">
          <Label htmlFor="review-comment" className="text-[11px] uppercase tracking-[0.28em] text-(--gv-muted)">Review</Label>
          <Textarea
            id="review-comment"
            name="comment"
            value={comment}
            onChange={(event) => setComment(event.target.value)}
            placeholder="Write your honest review here..."
            required
            className="resize-none bg-(--gv-vellum) border border-(--gv-border) text-(--gv-ink)"
            style={{ minHeight: 140 }}
          />
        </div>

        <div className="grid gap-3">
          <Label className="text-[11px] uppercase tracking-[0.28em] text-(--gv-muted)">Upload images (optional)</Label>
          <div className="flex flex-col gap-3">
            <input
              id="review-images"
              name="reviewImages"
              type="file"
              accept="image/*"
              multiple
              onChange={handleFileChange}
              className="text-sm text-(--gv-ink) file:mr-4 file:rounded-full file:border-0 file:bg-(--gv-ink) file:px-4 file:py-2 file:text-(--gv-vellum) file:font-semibold"
            />
            <p className="text-xs text-(--gv-muted)">Upload up to 3 photos to show your experience with the product.</p>
          </div>
          {uploadError ? <p className="text-xs text-(--gv-danger)">{uploadError}</p> : null}
          {uploadedImages.length > 0 ? (
            <div className="grid grid-cols-3 gap-3">
              {uploadedImages.map((image) => (
                <div key={image.url} className="relative rounded-3xl overflow-hidden border border-zinc-200 bg-white shadow-sm">
                  <img src={image.preview} alt={image.name} className="h-24 w-full object-cover" />
                  <button
                    type="button"
                    onClick={() => removeImage(image.url)}
                    className="absolute top-2 right-2 inline-flex h-7 w-7 items-center justify-center rounded-full bg-white/90 text-zinc-900 shadow-sm"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-2">
          {submitError ? (
            <p className="text-xs text-red-500">{submitError}</p>
          ) : null}
          {submitSuccess ? (
            <p className="text-xs text-emerald-600">Your review has been submitted successfully.</p>
          ) : null}
        </div>

        <Button
          type="submit"
          disabled={isSubmitting || isUploading}
          className="w-full rounded-full bg-zinc-900 py-4 text-xs font-black uppercase tracking-[0.3em] text-white hover:bg-zinc-800"
        >
          {isUploading ? (
            <span className="inline-flex items-center gap-2"><Loader2 className="animate-spin" size={14} /> Uploading...</span>
          ) : isSubmitting ? (
            "Posting review..."
          ) : (
            "Submit review"
          )}
        </Button>
      </div>
    </form>
  );
}
