'use client'

import { useEffect } from 'react'
import { useParams, useRouter, useSearchParams } from 'next/navigation'
import ChatUI from '@/src/components/ChatUI'
import { useChatStore } from '@/src/store/useChatStore'

export default function ChatPage() {
  const { id } = useParams<{ id: string }>()
  const searchParams = useSearchParams()
  const { chats, fetchChats, currentChat, setCurrentChat } = useChatStore()
  const router = useRouter()

  useEffect(() => {
    fetchChats()
  }, [fetchChats])

  useEffect(() => {
    if (!id) return

    if (id === 'new') {
      const preselectedDoc = searchParams.get('doc')
      setCurrentChat({ _id: 'new', title: 'New Chat', messages: [], documentIds: preselectedDoc ? [preselectedDoc] : [] })
      return
    }

    const chat = chats.find((item) => item._id === id)
    if (chat) {
      setCurrentChat(chat)
    }
  }, [id, chats, setCurrentChat, searchParams])

  if (!currentChat) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Chat not found</h2>
          <button
            onClick={() => router.push('/')}
            className="px-6 py-2 bg-primary text-primary-foreground rounded-xl hover:bg-primary/90 transition-all"
          >
            Back to Dashboard
          </button>
        </div>
      </div>
    )
  }

  return <ChatUI />
}
