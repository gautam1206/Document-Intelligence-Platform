'use client'

import { useState } from 'react'
import { File, MessageCircle, Plus, Upload } from 'lucide-react'
import { toast } from 'react-hot-toast'
import { useChatStore } from '@/src/store/useChatStore'
import { useDocumentsStore } from '@/src/store/useDocumentsStore'
import ChatList from './ChatList'
import DocumentsList from './DocumentsList'
import DocumentUpload from './DocumentUpload'
import { Button } from './ui/button'
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs'

export default function DocumentsDashboard() {
  const [activeTab, setActiveTab] = useState('documents')
  const { documents, loading: docsLoading } = useDocumentsStore()
  const { createChat, chats } = useChatStore()

  const handleNewChat = async () => {
    await createChat('New Chat')
    toast.success('New chat created!')
    setActiveTab('chats')
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-black bg-gradient-to-r from-foreground to-primary bg-clip-text text-transparent">Dashboard</h1>
          <p className="text-xl text-muted-foreground mt-2">
            {docsLoading ? 'Loading...' : `${documents.length} documents • ${chats.length} chats`}
          </p>
        </div>

        <div className="flex gap-3 flex-wrap">
          <DocumentUpload />
          <Button onClick={handleNewChat} size="lg" className="glow flex items-center space-x-2" type="button">
            <Plus className="h-5 w-5" />
            <span>New Chat</span>
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-3 bg-background/50 backdrop-blur-sm border border-border/50 rounded-xl p-1">
          <TabsTrigger value="documents">
            <File className="h-4 w-4 mr-2" />
            Documents
          </TabsTrigger>
          <TabsTrigger value="chats">
            <MessageCircle className="h-4 w-4 mr-2" />
            Chats
          </TabsTrigger>
          <TabsTrigger value="upload" className="lg:justify-start">
            <Upload className="h-4 w-4 mr-2" />
            Upload
          </TabsTrigger>
        </TabsList>

        <TabsContent value="documents" className="mt-8">
          <DocumentsList />
        </TabsContent>

        <TabsContent value="chats" className="mt-8">
          <ChatList />
        </TabsContent>

        <TabsContent value="upload" className="mt-8">
          <DocumentUpload standalone />
        </TabsContent>
      </Tabs>
    </div>
  )
}