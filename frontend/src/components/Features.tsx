export default function Features() {
  return (
    <section id="features" className="py-32 bg-gradient-to-b from-transparent to-background/50">
      <div className="container mx-auto px-4">
        <div className="text-center mb-20">
          <h2 className="text-4xl md:text-5xl font-black bg-gradient-to-r from-gray-900 to-gray-700 dark:from-white dark:to-gray-200 bg-clip-text text-transparent mb-6">
            Production-Ready Architecture
          </h2>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Built with enterprise-grade components for reliability and scalability
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-12">
            <FeatureItem
              icon="📄"
              title="Advanced Processing Pipeline"
              description="Background queue processing with BullMQ + Redis. Chunking, embedding generation, fault-tolerant."
            />
            <FeatureItem
              icon="🔍"
              title="Semantic Retrieval"
              description="Cosine similarity matching with relevance scoring. Multi-step retrieval, not single API call."
            />
            <FeatureItem
              icon="🛡️"
              title="Strict Data Isolation"
              description="JWT auth, MongoDB user-scoped queries. No cross-user data leakage."
            />
            <FeatureItem
              icon="⚡"
              title="Custom Advanced Feature"
              description="**Smart Context Selection** - Automatically selects most relevant documents for each query based on recency and relevance score."
            />
          </div>
          
          <div className="relative">
            <div className="bg-gradient-to-br from-blue-500/10 to-purple-500/10 p-12 rounded-3xl border border-border/20 backdrop-blur-sm glow">
              <h3 className="text-3xl font-black text-center mb-8 text-foreground">
                Architecture Flow
              </h3>
              <div className="space-y-6 text-sm">
                <div className="flex items-start space-x-3 p-4 bg-white/20 rounded-2xl">
                  <span className="bg-blue-500 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">1</span>
                  <div>
                    <div className="font-semibold">Upload → Queue</div>
                    <div className="text-muted-foreground">PDF/DOCX → Text Extraction → Chunking → Embeddings</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-white/20 rounded-2xl">
                  <span className="bg-purple-500 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">2</span>
                  <div>
                    <div className="font-semibold">Query → Retrieve</div>
                    <div className="text-muted-foreground">Query Embedding → Similarity Search → Top-K Chunks</div>
                  </div>
                </div>
                <div className="flex items-start space-x-3 p-4 bg-white/20 rounded-2xl">
                  <span className="bg-green-500 text-white w-8 h-8 rounded-xl flex items-center justify-center font-bold text-sm flex-shrink-0 mt-0.5">3</span>
                  <div>
                    <div className="font-semibold">Generate → Cite</div>
                    <div className="text-muted-foreground">Context-Aware LLM + Source Attribution</div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}

function FeatureItem({ icon, title, description }: { icon: string; title: string; description: string }) {
  return (
    <div className="group flex items-start space-x-4 p-6 hover:bg-accent/50 rounded-2xl transition-all cursor-pointer">
      <div className="flex-shrink-0 w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-2xl flex items-center justify-center text-2xl font-bold text-white shadow-lg glow mt-1">
        {icon}
      </div>
      <div>
        <h4 className="font-bold text-xl mb-2 group-hover:text-primary transition-colors">{title}</h4>
        <p className="text-muted-foreground leading-relaxed">{description}</p>
      </div>
    </div>
  )
}