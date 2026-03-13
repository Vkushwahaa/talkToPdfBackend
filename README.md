# RAG Backend (Express + Supabase)

Skeleton project for a RAG "Chat with your PDF" backend.

Folders:
- src/config: Supabase client
- src/middleware: auth middleware
- src/controllers: route handlers
- src/services: pdf parsing, chunking, embeddings, vector ops
- src/routes: api routes
- src/utils: helpers

Run:
1. fill .env with your secrets (don't commit)
2. npm install (we will add dependencies next)
3. npm run dev
