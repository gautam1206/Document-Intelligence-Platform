'use client'

import { useCallback, useState } from 'react'
import { useDropzone } from 'react-dropzone'
import { useDocumentsStore } from '@/src/store/useDocumentsStore'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'
import { Upload } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { cn } from '@/src/lib/utils'

interface Props {
  standalone?: boolean
}

export default function DocumentUpload({ standalone = false }: Props) {
  const { uploadDocument, loading } = useDocumentsStore()
  const [dragActive, setDragActive] = useState(false)

  const onDrop = useCallback(
    async (acceptedFiles: File[]) => {
      setDragActive(false)
      if (acceptedFiles.length > 0) {
        const file = acceptedFiles[0]
        toast.loading('Processing document...', { id: 'upload' })
        try {
          await uploadDocument(file)
          toast.success('Document uploaded successfully!', { id: 'upload' })
        } catch {
          toast.error('Upload failed', { id: 'upload' })
        }
      }
    },
    [uploadDocument]
  )

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/pdf': ['.pdf'],
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
      'application/vnd.ms-powerpoint': ['.ppt'],
      'application/vnd.openxmlformats-officedocument.presentationml.presentation': ['.pptx'],
    },
    maxFiles: 1,
    maxSize: 50 * 1024 * 1024,
    multiple: false,
    onDragEnter: () => setDragActive(true),
    onDragLeave: () => setDragActive(false),
  })

  if (standalone) {
    return (
      <Card className="glow border-2 border-dashed border-primary/50 hover:border-primary">
        <CardHeader>
          <CardTitle className="flex items-center justify-center space-x-2 text-2xl">
            <Upload className="h-8 w-8" />
            <span>Upload Document</span>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div
            {...getRootProps()}
            className={cn(
              'group relative flex flex-col items-center justify-center p-12 border-2 border-dashed border-muted-foreground/25 rounded-2xl text-center hover:border-primary/50 hover:bg-primary/5 cursor-pointer transition-all duration-300',
              dragActive && 'border-primary/75 bg-primary/10 glow'
            )}
          >
            <input {...getInputProps()} />
            <Upload className="h-16 w-16 text-muted-foreground group-hover:text-primary mb-4 transition-colors" />
            <div className="space-y-2">
              <p className="text-lg font-semibold text-foreground">
                {isDragActive ? 'Drop your file here...' : 'Drag and drop or click to upload'}
              </p>
              <p className="text-sm text-muted-foreground">PDF, DOCX, PPT/PPTX (Max 50MB)</p>
            </div>
            {dragActive && <div className="absolute inset-0 bg-primary/10 animate-pulse rounded-2xl" />}
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <Button
      {...getRootProps()}
      size="lg"
      variant="outline"
      className="glow h-14 px-8 group flex items-center space-x-3"
      disabled={loading}
      type="button"
    >
      <input {...getInputProps()} />
      <Upload className={cn('h-5 w-5 group-hover:rotate-12 transition-transform', loading && 'animate-spin')} />
      <span>{loading ? 'Processing...' : 'Upload Document'}</span>
    </Button>
  )
}