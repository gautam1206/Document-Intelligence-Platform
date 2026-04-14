'use client'

import { useState } from 'react'
import Link from 'next/link'
import { AlertCircle, CheckCircle, Clock, File, MessageCircle, Trash2 } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { Document } from '@/src/types'
import { formatBytes, formatDate, getFileIcon, truncate } from '@/src/lib/utils'
import { useDocumentsStore } from '@/src/store/useDocumentsStore'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card'

const statusConfig = {
  processing: {
    label: 'Processing',
    color: 'default' as const,
    icon: Clock,
  },
  completed: {
    label: 'Ready',
    color: 'success' as const,
    icon: CheckCircle,
  },
  failed: {
    label: 'Failed',
    color: 'destructive' as const,
    icon: AlertCircle,
  },
} as const

export default function DocumentsList() {
  const { documents, deleteDocument, loading } = useDocumentsStore()
  const [deletingId, setDeletingId] = useState<string | null>(null)

  const handleDelete = async (doc: Document) => {
    if (deletingId === doc._id) return

    setDeletingId(doc._id)
    try {
      await deleteDocument(doc._id)
      toast.success(`${doc.originalName} deleted`)
    } catch {
      toast.error('Failed to delete document')
    } finally {
      setDeletingId(null)
    }
  }

  if (documents.length === 0) {
    return (
      <Card className="border-dashed border-muted-foreground/50">
        <CardHeader className="text-center">
          <File className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="text-2xl">No documents yet</CardTitle>
          <CardDescription>
            Upload your first document to get started with AI-powered analysis
          </CardDescription>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {documents.map((doc) => {
        const status = statusConfig[doc.status as keyof typeof statusConfig]
        const Icon = status.icon

        return (
          <Card key={doc._id} className="group hover:shadow-xl transition-all overflow-hidden">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center text-xs font-bold text-white shadow-lg">
                    {getFileIcon(doc.originalName)}
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight group-hover:text-primary transition-colors">
                      {truncate(doc.originalName, 40)}
                    </h3>
                    <p className="text-sm text-muted-foreground">{formatBytes(doc.metadata.size)}</p>
                  </div>
                </div>
                <Badge variant={status.color} className="flex items-center space-x-1">
                  <Icon className="h-3 w-3" />
                  <span>{status.label}</span>
                </Badge>
              </div>
              <div className="text-xs text-muted-foreground space-y-1">
                <div>ID: {truncate(doc._id, 12)}</div>
                <div>{formatDate(doc.createdAt)}</div>
              </div>
            </CardHeader>

            <CardContent className="pt-0 pb-6 space-y-3">
              <div className="flex gap-2">
                {doc.status === 'completed' && (
                  <Button variant="outline" size="sm" asChild>
                    <Link href={`/chat/new?doc=${doc._id}`}>
                      <MessageCircle className="h-4 w-4 mr-1" />
                      Chat
                    </Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(doc)}
                  disabled={loading || deletingId === doc._id}
                  className="text-destructive hover:text-destructive hover:bg-destructive/10"
                >
                  {deletingId === doc._id ? (
                    <>
                      <div className="w-4 h-4 border-2 border-destructive border-t-transparent rounded-full animate-spin mr-2" />
                      Deleting...
                    </>
                  ) : (
                    <>
                      <Trash2 className="h-4 w-4 mr-1" />
                      Delete
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        )
      })}
    </div>
  )
}