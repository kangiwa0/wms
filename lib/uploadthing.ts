
// lib/uploadthing.ts
import { generateReactHelpers } from "@uploadthing/react"
import type { OurFileRouter } from "@/app/api/uploadthing/core"

// These are the hooks you'll use inside components
export const { useUploadThing, uploadFiles } =
    generateReactHelpers<OurFileRouter>()