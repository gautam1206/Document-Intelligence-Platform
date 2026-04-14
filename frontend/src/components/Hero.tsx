import { Button } from './ui/button'
import { ShieldCheck, FileText, Sparkles, MessageCircle } from 'lucide-react'
import Link from 'next/link'

export default function Hero() {
  return (
    <section className="py-20 md:py-32 text-center">
      <div className="max-w-4xl mx-auto px-4">
        <div className="inline-flex items-center px-6 py-3 rounded-full bg-blue-100 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-800 mb-8 glow">
          <Sparkles className="h-5 w-5 mr-2 text-blue-600 dark:text-blue-400" />
          <span className="text-sm font-medium text-blue-800 dark:text-blue-200">
            Advanced RAG System • Multi-document support • Source citations
          </span>
        </div>
        
        <h1 className="text-5xl md:text-7xl font-black bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent mb-6 leading-tight">
          Document Intelligence
          <span className="block text-4xl md:text-5xl bg-gradient-to-r from-blue-600 to-purple-600">
            Platform
          </span>
        </h1>
        
        <p className="text-xl md:text-2xl text-muted-foreground mb-12 max-w-2xl mx-auto leading-relaxed">
          Upload any document (PDF, DOCX, PPT) and chat with your content. 
          Get accurate, source-grounded answers powered by advanced RAG.
        </p>
        
        <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-20">
          <Button size="lg" asChild className="glow group">
            <Link href="#auth-modal">
              🚀 Start Chatting with Docs
              <span className="ml-2 group-hover:translate-x-1 transition-transform" />
            </Link>
          </Button>
          <Button variant="outline" size="lg" asChild>
            <Link href="#features">See Features</Link>
          </Button>
        </div>

        <div className="grid md:grid-cols-3 gap-8 mt-24">
          <FeatureCard
            icon={<FileText className="h-12 w-12" />}
            title="Multi-Format Support"
            description="PDF, DOCX, PPTX and more. Automatic text extraction and chunking."
          />
          <FeatureCard
            icon={<Sparkles className="h-12 w-12" />}
            title="AI-Powered RAG"
            description="Semantic search, relevance ranking, and grounded responses with citations."
          />
          <FeatureCard
            icon={<ShieldCheck className="h-12 w-12" />}
            title="Enterprise Security"
            description="User isolation, JWT auth, encrypted data. Your docs stay private."
          />
        </div>
      </div>
    </section>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="group p-8 rounded-2xl border border-border/50 hover:border-primary/50 hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 bg-white/50 dark:bg-white/10 backdrop-blur-sm">
      <div className="text-primary mb-6">{icon}</div>
      <h3 className="text-xl font-bold text-foreground mb-3 group-hover:text-primary transition-colors">{title}</h3>
      <p className="text-muted-foreground leading-relaxed">{description}</p>
    </div>
  )
}