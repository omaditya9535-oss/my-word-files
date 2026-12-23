import { getStore } from "@netlify/blobs";

const STORE_NAME = "word-documents";
const MAX_FILE_SIZE = 10 * 1024 * 1024;

function json(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8" }
  });
}

function originalNameFromKey(key) {
  const marker = key.indexOf("--");
  if (marker < 0) return "document";
  try { return decodeURIComponent(key.slice(marker + 2)); }
  catch { return "document"; }
}

export default async (request) => {
  const store = getStore(STORE_NAME);

  try {
    if (request.method === "GET") {
      const downloadKey = new URL(request.url).searchParams.get("download");

      if (downloadKey) {
        // Only allow keys that exist in this store.
        const blobs = await store.list();
        if (!blobs.blobs.some((item) => item.key === downloadKey)) {
          return json({ error: "File not found." }, 404);
        }
        const file = await store.get(downloadKey, { type: "blob" });
        if (!file) return json({ error: "File not found." }, 404);

        const name = originalNameFromKey(downloadKey);
        const contentType = name.toLowerCase().endsWith(".docx")
          ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          : "application/msword";

        return new Response(file, {
          headers: {
            "Content-Type": contentType,
            "Content-Disposition": `attachment; filename*=UTF-8''${encodeURIComponent(name)}`,
            "Cache-Control": "no-store"
          }
        });
      }

      const { blobs } = await store.list();
      const files = await Promise.all(blobs.map(async (item) => {
        const metadata = await store.getMetadata(item.key);
        return {
          key: item.key,
          name: originalNameFromKey(item.key),
          size: Number(metadata?.metadata?.size || 0)
        };
      }));
      files.sort((a, b) => a.name.localeCompare(b.name));
      return json({ files });
    }

    if (request.method === "POST") {
      const form = await request.formData();
      const file = form.get("file");

      if (!file || typeof file.arrayBuffer !== "function") {
        return json({ error: "Please select a file." }, 400);
      }

      const name = String(file.name || "document").trim();
      const extension = name.split(".").pop().toLowerCase();
      if (!["doc", "docx"].includes(extension)) {
        return json({ error: "Only .doc and .docx files are allowed." }, 400);
      }
      if (file.size > MAX_FILE_SIZE) {
        return json({ error: "Maximum file size is 10 MB." }, 413);
      }

      const key = `${crypto.randomUUID()}--${encodeURIComponent(name)}`;
      await store.set(key, file, {
        metadata: { size: file.size, contentType: file.type || "application/octet-stream" }
      });
      return json({ success: true }, 201);
    }

    return json({ error: "Method not allowed." }, 405);
  } catch (error) {
    console.error("File storage error:", error);
    return json({ error: "A server error occurred. Please try again." }, 500);
  }
};

export const config = { path: "/api/files" };
