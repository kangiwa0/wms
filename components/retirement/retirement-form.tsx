
// components/retirement/retirement-form.tsx
"use client"

import { useRef, useState } from "react"
import { useUploadThing } from "@/lib/uploadthing"
import { submitRetirement } from "@/app/actions/retirement"
import { BalanceSummary } from "./balance-summary"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
    Upload, X, FileText, ImageIcon,
    Loader2, CheckCircle,
} from "lucide-react"

interface RetirementFormProps {
    advanceId: string
    approvedAmount: number
}

type UploadedFile = {
    url: string
    name: string
}

export function RetirementForm({
    advanceId,
    approvedAmount,
}: RetirementFormProps) {
    const formRef = useRef<HTMLFormElement>(null)

    // Files the user has selected but not yet uploaded
    const [selectedFiles, setSelectedFiles] = useState<File[]>([])

    // Files that have been successfully uploaded to UploadThing
    const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([])

    // The amount the employee spent — tracked to show live balance preview
    const [amountSpent, setAmountSpent] = useState<number>(0)

    const [isUploading, setIsUploading] = useState(false)
    const [isSubmitting, setIsSubmitting] = useState(false)
    const [uploadError, setUploadError] = useState("")
    const [formErrors, setFormErrors] = useState<Record<string, string[]>>({})

    // UploadThing hook — handles the actual file upload
    const { startUpload } = useUploadThing("receiptUploader", {
        onClientUploadComplete: (res) => {
            // res is an array of uploaded file info
            const newFiles = res.map((f) => ({ url: f.url, name: f.name }))
            setUploadedFiles((prev) => [...prev, ...newFiles])
            setSelectedFiles([])
            setIsUploading(false)
        },
        onUploadError: (err) => {
            setUploadError(err.message)
            setIsUploading(false)
        },
    })

    function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        if (!e.target.files) return
        const files = Array.from(e.target.files)

        // Max 5 receipts total
        if (uploadedFiles.length + files.length > 5) {
            setUploadError("Maximum 5 receipts allowed")
            return
        }

        setSelectedFiles(files)
        setUploadError("")
    }

    async function handleUpload() {
        if (selectedFiles.length === 0) return
        setIsUploading(true)
        setUploadError("")
        await startUpload(selectedFiles)
    }

    function removeUploadedFile(index: number) {
        setUploadedFiles((prev) => prev.filter((_, i) => i !== index))
    }

    async function handleSubmit(formData: FormData) {
        // Validate at least one receipt uploaded
        if (uploadedFiles.length === 0) {
            setFormErrors({ receiptUrls: ["Please upload at least one receipt"] })
            return
        }

        setIsSubmitting(true)
        setFormErrors({})

        // Pass uploaded file URLs as JSON strings
        formData.set("receiptUrls", JSON.stringify(uploadedFiles.map((f) => f.url)))
        formData.set("receiptNames", JSON.stringify(uploadedFiles.map((f) => f.name)))

        const result = await submitRetirement(formData)

        if (result?.success === false) {
            setFormErrors(result.errors as Record<string, string[]>)
            setIsSubmitting(false)
        }
    }

    // Live balance preview as employee types amount spent
    const balance = approvedAmount - (amountSpent || 0)

    return (
        <form ref={formRef} action={handleSubmit} className="space-y-6">
            <input type="hidden" name="advanceId" value={advanceId} />

            {/* Amount spent */}
            <div className="space-y-1.5">
                <Label htmlFor="amountSpent">Actual amount spent (₦) *</Label>
                <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm font-medium">
                        ₦
                    </span>
                    <Input
                        id="amountSpent"
                        name="amountSpent"
                        type="number"
                        min="0"
                        step="100"
                        placeholder="e.g. 45000"
                        className="pl-8"
                        onChange={(e) => setAmountSpent(parseFloat(e.target.value) || 0)}
                    />
                </div>
                {formErrors.amountSpent && (
                    <p className="text-sm text-destructive">{formErrors.amountSpent[0]}</p>
                )}
            </div>

            {/* Live balance preview — updates as user types */}
            {amountSpent > 0 && (
                <BalanceSummary
                    approvedAmount={approvedAmount}
                    amountSpent={amountSpent}
                    balance={balance}
                />
            )}

            {/* Notes */}
            <div className="space-y-1.5">
                <Label htmlFor="notes">
                    Notes{" "}
                    <span className="text-muted-foreground text-xs">(optional)</span>
                </Label>
                <Textarea
                    id="notes"
                    name="notes"
                    placeholder="Any additional context about the expenses..."
                    rows={2}
                />
            </div>

            {/* Receipt upload */}
            <div className="space-y-3">
                <Label>Receipts * (max 5 files, PDF or image, 4MB each)</Label>

                {/* Uploaded files list */}
                {uploadedFiles.length > 0 && (
                    <div className="space-y-2">
                        {uploadedFiles.map((file, i) => (
                            <div
                                key={i}
                                className="flex items-center gap-3 bg-green-50 border border-green-200 rounded-lg px-3 py-2"
                            >
                                <CheckCircle className="h-4 w-4 text-green-600 flex-shrink-0" />
                                {file.name.match(/\.(jpg|jpeg|png|gif|webp)$/i)
                                    ? <ImageIcon className="h-4 w-4 text-muted-foreground" />
                                    : <FileText className="h-4 w-4 text-muted-foreground" />
                                }
                                <span className="text-sm flex-1 truncate">{file.name}</span>
                                <button
                                    type="button"
                                    onClick={() => removeUploadedFile(i)}
                                    className="text-muted-foreground hover:text-destructive"
                                >
                                    <X className="h-4 w-4" />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* File picker + upload button */}
                {uploadedFiles.length < 5 && (
                    <Card className="border-dashed">
                        <CardContent className="pt-4">
                            <div className="flex items-center gap-3">
                                <Input
                                    type="file"
                                    accept="image/*,.pdf"
                                    multiple
                                    onChange={handleFileSelect}
                                    className="flex-1"
                                />
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={handleUpload}
                                    disabled={selectedFiles.length === 0 || isUploading}
                                    className="gap-2 flex-shrink-0"
                                >
                                    {isUploading
                                        ? <Loader2 className="h-4 w-4 animate-spin" />
                                        : <Upload className="h-4 w-4" />
                                    }
                                    {isUploading ? "Uploading..." : "Upload"}
                                </Button>
                            </div>

                            {selectedFiles.length > 0 && !isUploading && (
                                <p className="text-xs text-muted-foreground mt-2">
                                    {selectedFiles.length} file{selectedFiles.length > 1 ? "s" : ""} selected —
                                    click Upload to upload them
                                </p>
                            )}
                        </CardContent>
                    </Card>
                )}

                {uploadError && (
                    <p className="text-sm text-destructive">{uploadError}</p>
                )}

                {formErrors.receiptUrls && (
                    <p className="text-sm text-destructive">{formErrors.receiptUrls[0]}</p>
                )}
            </div>

            {/* Submit */}
            <Button
                type="submit"
                disabled={isSubmitting || isUploading || uploadedFiles.length === 0}
                className="w-full gap-2"
            >
                {isSubmitting && <Loader2 className="h-4 w-4 animate-spin" />}
                {isSubmitting ? "Submitting retirement..." : "Submit Retirement"}
            </Button>

        </form>
    )
}