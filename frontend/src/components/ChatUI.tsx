'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import { ArrowLeft, Bot, FileText, Home, Loader2, Send, Sparkles, User } from 'lucide-react'
import { useRouter } from 'next/navigation'
import { toast } from 'react-hot-toast'
import { cn, formatDate } from '@/src/lib/utils'
import { useChatStore } from '@/src/store/useChatStore'
import { useDocumentsStore } from '@/src/store/useDocumentsStore'
import { Badge } from './ui/badge'
import { Button } from './ui/button'
import { Input } from '@/src/components/ui/input'

function truncate(str: string, length: number): string {
  return str.length > length ? `${str.substring(0, length)}...` : str
}

export default function ChatUI() {
  const router = useRouter()
  const [input, setInput] = useState('')
  const [selectedDocs, setSelectedDocs] = useState<string[]>([])
  const messagesEndRef = useRef<HTMLDivElement>(null)

  const { documents } = useDocumentsStore()
  const { sendMessage, createChat, currentChat, loading } = useChatStore()

  const messages = useMemo(() => currentChat?.messages || [], [currentChat])

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages, loading])

  useEffect(() => {
    if (currentChat?.documentIds?.length) {
      setSelectedDocs(currentChat.documentIds)
    }
  }, [currentChat?._id, currentChat?.documentIds])

  const handleSend = async (overrideQuestion?: string) => {
    const question = (overrideQuestion ?? input).trim()
    if (!question || loading) return

    setInput('')

    try {
      let chatId = currentChat?._id
      if (!chatId || chatId === 'new') {
        const created = await createChat('New Chat', selectedDocs)
        chatId = created._id
      }

      if (!chatId) {
        throw new Error('Unable to create chat')
      }

      await sendMessage(chatId, question, selectedDocs)
    } catch {
      toast.error('Failed to send message')
    }
  }

  const explainSelectedDocs = async () => {
    if (selectedDocs.length === 0) {
      toast.error('Select at least one document first')
      return
    }
    await handleSend('Please explain these selected documents in simple language with key points and summary.')
  }

  return (
    <div className="h-[70vh] lg:h-[80vh] flex flex-col bg-background/50 backdrop-blur-sm rounded-3xl border border-border shadow-2xl overflow-hidden glow">
      <div className="border-b border-border/50 bg-gradient-to-r from-background to-muted/50 p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-blue-600 rounded-2xl flex items-center justify-center text-white shadow-lg">
              <Bot className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-bold text-xl">DocAI Assistant</h2>
              <p className="text-sm text-muted-foreground">
                {currentChat?.title || 'New Chat'} • {messages.length} messages
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {selectedDocs.length > 0 && (
              <Badge className="flex items-center space-x-1 bg-secondary text-secondary-foreground">
                <FileText className="h-3 w-3" />
                <span>{selectedDocs.length}</span>
              </Badge>
            )}
            <Button
              variant="outline"
              size="sm"
              type="button"
              onClick={() => router.push('/')}
              className="hover:scale-105 transition-transform"
            >
              <Home className="h-4 w-4 mr-1" />
              Home
            </Button>
            <Button
              variant="ghost"
              size="sm"
              type="button"
              onClick={() => router.back()}
              className="hover:scale-105 transition-transform"
            >
              <ArrowLeft className="h-4 w-4 mr-1" />
              Back
            </Button>
          </div>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto p-6 space-y-4">
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
            <Bot className="h-16 w-16 mb-4 opacity-50" />
            <h3 className="text-xl font-semibold mb-2">Ready to chat!</h3>
            <p>Select documents and ask questions about your content</p>
          </div>
        ) : (
          messages.map((message, index) => (
            <div key={index} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`chat-bubble ${message.role === 'user' ? 'user-bubble' : 'assistant-bubble'} max-w-[80%]`}>
                <div className="leading-relaxed whitespace-pre-wrap">{message.content}</div>

                {message.sources && message.sources.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-2 pt-3 border-t border-border/50">
                    {message.sources.map((source, sIndex) => (
                      <div key={sIndex} className="source-chip">
                        Source {sIndex + 1} ({Math.round(source.score * 100)}%)
                      </div>
                    ))}
                  </div>
                )}

                <div className="mt-2 text-xs text-muted-foreground opacity-75 flex items-center justify-end">
                  {formatDate(new Date())}
                  {message.role === 'user' ? <User className="h-3 w-3 ml-1" /> : <Bot className="h-3 w-3 ml-1" />}
                </div>
              </div>
            </div>
          ))
        )}

        {loading && (
          <div className="flex justify-start">
            <div className="assistant-bubble">
              <div className="flex items-center space-x-2">
                <Loader2 className="h-5 w-5 animate-spin" />
                <span>DocAI is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      <div className="p-0 border-t border-border/50 bg-background/75">
        <div className="p-6 space-y-4">
          {documents.length > 0 && (
            <div className="flex flex-wrap gap-2">
              {documents.slice(0, 6).map((doc) => (
                <Button
                  key={doc._id}
                  variant={selectedDocs.includes(doc._id) ? 'default' : 'outline'}
                  onClick={() => {
                    setSelectedDocs((prev) =>
                      prev.includes(doc._id) ? prev.filter((id) => id !== doc._id) : [...prev, doc._id]
                    )
                  }}
                  type="button"
                  className="transition-transform hover:scale-105"
                >
                  {truncate(doc.originalName, 20)}
                </Button>
              ))}
            </div>
          )}

          <div className="flex items-end space-x-3">
            <Button
              onClick={explainSelectedDocs}
              disabled={loading || selectedDocs.length === 0}
              variant="outline"
              className="h-12 hidden md:inline-flex hover:scale-105 transition-transform"
              type="button"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Explain Docs
            </Button>
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSend()
                }
              }}
              placeholder="Ask anything about your documents..."
              className="flex-1 min-h-[44px] resize-none"
              disabled={loading}
            />
            <Button
              onClick={() => handleSend()}
              disabled={loading || !input.trim()}
              className="h-12 w-12 glow hover:scale-105 transition-transform"
              type="button"
            >
              <Send className={cn('h-5 w-5', loading && 'animate-pulse')} />
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
