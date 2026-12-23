# My Word Files — Netlify Blobs version

## Deploy
1. Extract this ZIP.
2. Upload the project folder to your Git repository connected to Netlify, or deploy it using Netlify CLI.
3. Netlify should detect `netlify.toml`, install `@netlify/blobs`, and deploy the function.
4. Open your deployed site and test uploading a `.doc` or `.docx` file.
5. In Netlify, open your site's **Data & Storage → Blobs** area to inspect the `word-documents` store.

## Important
- The frontend and API are public in this starter version: any visitor can upload, list, and download documents.
- Do not use this for private or sensitive files. Add authentication and authorization before using it for personal documents.
- The upload limit in this example is 10 MB per file.
- Netlify Blobs is persistent storage associated with your Netlify site; it is separate from the deployed HTML files.
