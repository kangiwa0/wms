
// app/api/uploadthing/core.ts
import { createUploadthing, type FileRouter } from "uploadthing/next"
import { auth } from "@/auth"

const f = createUploadthing()

export const ourFileRouter = {
    // This is the "route" employees use to upload receipts
    receiptUploader: f({
        // Accept images and PDFs, max 4MB each, up to 5 files
        image: { maxFileSize: "4MB", maxFileCount: 5 },
    })
        // Runs on the server before upload starts — check auth
        .middleware(async () => {
            // const session = await auth()
            // if (!session?.user) throw new Error("Unauthorized")

            // Whatever you return here is passed to onUploadComplete
            return { userId: "test-user-id" }
        })
        // Runs on the server after upload completes
        .onUploadComplete(async ({ metadata, file }) => {
            console.log("Receipt uploaded by user:", metadata.userId)
            console.log("File URL:", file.url)
            // Return data you want back on the client
            return { uploadedBy: metadata.userId, url: file.url }
        }),
} satisfies FileRouter

export type OurFileRouter = typeof ourFileRouter