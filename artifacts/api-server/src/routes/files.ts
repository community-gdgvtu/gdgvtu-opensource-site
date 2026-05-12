import { Router } from "express";
import { requireAuth } from "../middlewares/auth";
import { GetUploadUrlBody, GetUploadUrlResponse } from "@workspace/api-zod";

const router = Router();

// POST /files/upload-url
// Returns a pre-signed URL for uploading to Firebase Storage
// For now, this generates a direct Firebase Storage upload URL using the REST API
// The frontend can upload directly to Firebase Storage after getting the URL
router.post("/files/upload-url", requireAuth, async (req, res): Promise<void> => {
  const parsed = GetUploadUrlBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: parsed.error.message });
    return;
  }

  const { fileName, fileType, purpose } = parsed.data;
  const bucket = process.env.FIREBASE_STORAGE_BUCKET;

  if (!bucket) {
    // Fallback: return a mock URL structure for development
    const publicUrl = `https://storage.googleapis.com/csoc-uploads/${purpose}/${req.authUser!.uid}/${fileName}`;
    res.json(
      GetUploadUrlResponse.parse({
        uploadUrl: publicUrl,
        publicUrl,
        expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
      })
    );
    return;
  }

  // For Firebase Storage, direct uploads use the Firebase SDK on the client
  // This endpoint returns metadata the client needs to construct the upload path
  const storagePath = `${purpose}/${req.authUser!.uid}/${Date.now()}_${fileName}`;
  const publicUrl = `https://firebasestorage.googleapis.com/v0/b/${bucket}/o/${encodeURIComponent(storagePath)}?alt=media`;

  res.json(
    GetUploadUrlResponse.parse({
      uploadUrl: `https://firebasestorage.googleapis.com/v0/b/${bucket}/o?name=${encodeURIComponent(storagePath)}`,
      publicUrl,
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(),
    })
  );
});

export default router;
