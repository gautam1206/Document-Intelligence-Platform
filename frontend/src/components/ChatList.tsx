'use client'

import Link from 'next/link'
import { CheckCircle, MessageCircle, Trash2 } from 'lucide-react'
import { formatDate, truncate } from '@/src/lib/utils'
import { useChatStore } from '@/src/store/useChatStore'
import { Button } from './ui/button'
import { Card, CardContent, CardHeader, CardTitle } from './ui/card'

export default function ChatList() {
  const { chats } = useChatStore()

  if (chats.length === 0) {
    return (
      <Card>
        <CardHeader className="text-center">
          <MessageCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
          <CardTitle className="text-2xl">No chats yet</CardTitle>
          <p className="text-muted-foreground">
            Create your first chat to start asking questions about your documents
          </p>
        </CardHeader>
      </Card>
    )
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {chats.map((chat) => (
          <Card key={chat._id} className="group hover:shadow-xl transition-all hover:-translate-y-1">
            <CardHeader className="pb-4">
              <div className="flex items-start justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl flex items-center justify-center text-white shadow-lg">
                    <MessageCircle className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg leading-tight group-hover:text-primary">{truncate(chat.title, 40)}</h3>
                    <p className="text-sm text-muted-foreground">
                      {chat.messages.length} messages • {chat.documentIds.length} docs
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-1 text-xs text-muted-foreground">
                  <CheckCircle className="h-4 w-4" />
                  <span>Active</span>
                </div>
              </div>
              <p className="text-xs text-muted-foreground mt-2">
                Last message: {formatDate(chat.messages[chat.messages.length - 1]?.createdAt || chat.updatedAt || new Date())}
              </p>
            </CardHeader>

            <CardContent className="pt-0 pb-6">
              <div className="flex gap-2">
                <Button asChild size="sm" className="flex-1">
                  <Link href={`/chat/${chat._id}`}>Open Chat</Link>
                </Button>
                <Button variant="ghost" size="sm" type="button">
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  )
}