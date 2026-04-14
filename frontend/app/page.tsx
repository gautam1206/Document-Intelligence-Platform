'use client'

import { useEffect } from 'react'
import AuthModal from '@/src/components/AuthModal'
import DocumentsDashboard from '@/src/components/DocumentsDashboard'
import Features from '@/src/components/Features'
import Hero from '@/src/components/Hero'
import { useAuthStore } from '@/src/store/useAuthStore'
import { useDocumentsStore } from '@/src/store/useDocumentsStore'

export default function Home() {
  const { user, loading } = useAuthStore()
  const { fetchDocuments } = useDocumentsStore()

  useEffect(() => {
    if (user) {
      fetchDocuments()
    }
  }, [user, fetchDocuments])

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-primary"></div>
      </div>
    )
  }

  return <>{!user ? <><Hero /><Features /><AuthModal /></> : <DocumentsDashboard />}</>
}