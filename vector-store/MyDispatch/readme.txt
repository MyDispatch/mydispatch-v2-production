MyDispatch Vector-Store Struktur (lokal)
========================================

Store-ID (extern): vs_69382330fae481919429750c2fa90e4c
Zweck: Lokale Quellstruktur sammeln; Embedding/Upload muss außerhalb der Sandbox ausgeführt werden.

Pfad im Repo: vector-store/MyDispatch
Manifest: vector-store/MyDispatch/manifest.json (Liste der wichtigsten Quellen)

Wichtige Quellen (siehe manifest.json):
- Systembeschreibung: MyDispatch-Systembeschreibung.md
- Architektur & Abhängigkeiten: docs/ARCHITECTURE_MASTER.md, docs/DEPENDENCY_MAPPING.md, docs/ADVANCED_DEPENDENCY_DIAGRAMS.md
- Security/RLS: docs/SUPABASE_RLS_POLICIES.md
- Auth/JWT: docs/JWT_KEYS_INDEX.md, docs/JWT_KEYS_MIGRATION_GUIDE.md, docs/JWT_KEYS_DASHBOARD_CHECKLIST.md
- MCP/Email/Templates/QA/Go-Live: siehe manifest.json Einträge

Hinweis zum Betrieb:
- Embeddings erzeugen (z.B. mit OpenAI/gguf + LangChain) und in den externen Vector Store vs_69382330fae481919429750c2fa90e4c hochladen.
- Diese Sandbox schreibt NICHT direkt in externe Stores.
