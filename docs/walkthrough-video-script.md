# 3-5 Minute Walkthrough Script

## 0:00 - 0:30 | Intro
Hi, this is my **Document Intelligence Platform (RAG System)**.  
It is a full-stack TypeScript app built with **Next.js frontend**, **Node.js/Express backend**, and **MongoDB**.  
It supports multi-user document upload, background processing, semantic retrieval, and grounded chat responses with citations.

## 0:30 - 1:15 | Architecture Overview
Here is the high-level architecture in the README:
- User authenticates and uploads documents.
- Backend stores metadata and starts a processing pipeline.
- Pipeline extracts text, chunks content, creates embeddings, and stores chunks.
- During chat, system embeds query, retrieves and ranks relevant chunks, and generates grounded responses.
- Chat messages and citations are saved per user.

## 1:15 - 2:00 | Authentication + User Isolation
I will register/login with a user account.  
Now the dashboard loads only this user’s documents and chats.  
All backend queries are user-scoped with `userId`, so users cannot access each other’s data.

## 2:00 - 2:50 | Upload + Processing Pipeline
I upload a document (PDF/DOCX/PPTX).  
The document enters `processing` status.  
The backend extraction/chunk/embedding pipeline runs and marks it `completed`.  
If processing fails, status becomes `failed` and the app handles it gracefully.

## 2:50 - 3:50 | Chat + Grounded Retrieval
I open chat and ask a question about the uploaded document.  
The system retrieves top relevant chunks, then generates a response based only on retrieved context.  
The answer includes source references, and if context is insufficient, it returns a safe fallback instead of hallucinating.

## 3:50 - 4:30 | Advanced Feature
I added an advanced feature: **Explain Docs quick action**.  
With one click, the assistant creates a structured explanation of selected documents with key points and citations.  
This improves usability for users who want quick summaries before detailed Q&A.

## 4:30 - 5:00 | Deployment + Closing
The frontend and backend are deployed publicly (links in README).  
Environment variables are managed securely in deployment platforms.  
That completes the end-to-end system demonstration.
