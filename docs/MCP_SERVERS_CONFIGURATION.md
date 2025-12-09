# 🔌 MCP Servers Configuration & Integration

**MyDispatch Projekt:** ykfufejycdgwonrlbhzn (Frankfurt/eu-central-1)
**Created:** 09.12.2025 | Session 15
**Status:** 🟢 Ready for Integration

---

## 📚 Available MCP Server Configurations

### 1. **Supabase MCP Server**
- **File:** `config/mcp-supabase.json`
- **Size:** ~5.9 KB
- **Purpose:** Database operations, migrations, Edge Functions
- **Status:** ✅ Configured

**Key Capabilities:**
- Database migrations (DDL)
- SQL query execution
- Branch management
- Edge Function deployment
- Storage configuration
- Project management

**Environment Variables:**
```bash
SUPABASE_PROJECT_ID=ykfufejycdgwonrlbhzn
SUPABASE_API_KEY=your_api_key
SUPABASE_DB_PASSWORD=your_db_password
```

---

### 2. **HuggingFace MCP Server**
- **File:** `config/mcp-huggingface.json`
- **Size:** ~6 KB
- **Purpose:** AI models, text generation, embeddings
- **Status:** ✅ Configured

**Key Capabilities:**
- Text generation (Mistral, Llama2)
- Embeddings (multilingual, German-specific)
- Text classification
- Sentiment analysis
- Named entity recognition

**Supported Models:**
| Model | Use Case | Language |
|-------|----------|----------|
| Mistral-7B-Instruct | Chat, general text | Multi |
| Llama-2-7b-chat | Conversational AI | Multi |
| Multilingual-E5-Large | Semantic search | Multi (incl. German) |
| Distilbert-Multilingual | Text classification | Multi (incl. German) |

**Environment Variables:**
```bash
HUGGINGFACE_API_KEY=your_api_key
HUGGINGFACE_READ_TOKEN=your_read_token
```

---

### 3. **Unified MCP Configuration**
- **File:** `config/mcp-unified.json`
- **Size:** ~8.7 KB
- **Purpose:** Centralized configuration for all MCP servers
- **Status:** ✅ Configured

**Integrated Servers:**
- ✅ Supabase (Priority 1 - Critical)
- ✅ HuggingFace (Priority 2 - High)
- ✅ Vercel (Priority 3 - Medium)

**Features:**
- Health checks for each server
- Rate limiting configuration
- Fallback model definitions
- Environment variable management

---

## 🔧 Integration Points

### AI Chat Support (HuggingFace → Supabase Edge Function)

```
User Request
    ↓
API Route: /api/ai/chat
    ↓
Supabase Edge Function: supabase/functions/ai-chat/
    ↓
HuggingFace Model API (Mistral/Llama2)
    ↓
Streaming Response back to User
```

**Implementation:** `supabase/functions/ai-chat/index.ts`

---

### Booking Classification (HuggingFace Text Classification)

```
New Booking
    ↓
API Route: /api/ai/classify
    ↓
HuggingFace Text Classification
    ↓
Auto-assign Category/Priority
    ↓
Store in Supabase
```

---

### Semantic Search (HuggingFace Embeddings + Supabase pgvector)

```
Search Query
    ↓
Generate Embeddings (HuggingFace)
    ↓
Query Supabase pgvector extension
    ↓
Return Similar Bookings/Customers
```

---

## 🚀 Setup Instructions

### 1. Supabase MCP Server Setup

**Step 1: Get API Keys**
1. Öffne: https://supabase.com/dashboard/project/ykfufejycdgwonrlbhzn/settings/api
2. Kopiere: Project URL, anon key, service_role key

**Step 2: Configure Environment**
```bash
# .env.local
SUPABASE_PROJECT_ID=ykfufejycdgwonrlbhzn
SUPABASE_API_KEY=sbp_xxxxx
SUPABASE_DB_PASSWORD=xxxxx
```

**Step 3: Test Connection**
```bash
npm run test:supabase
```

---

### 2. HuggingFace MCP Server Setup

**Step 1: Create Account**
1. Öffne: https://huggingface.co/join
2. Erstelle Account und verifiziere Email

**Step 2: Get API Key**
1. Gehe zu: https://huggingface.co/settings/tokens
2. Erstelle neuen Token (Read access)
3. Kopiere Token

**Step 3: Configure Environment**
```bash
# .env.local
HUGGINGFACE_API_KEY=hf_xxxxx
HUGGINGFACE_READ_TOKEN=hf_xxxxx
```

**Step 4: Test Models**
```bash
npm run test:huggingface
```

---

### 3. Unified MCP Configuration Activation

**Option A: Via Claude/VS Code**
```
Open command palette: Cmd+Shift+P
Search: "Claude: Use MCP Configuration"
Select: config/mcp-unified.json
```

**Option B: Manual Setup**
```bash
# Copy to Claude config directory
cp config/mcp-unified.json ~/.config/claude/mcp-config.json
```

---

## 📊 Health Check & Monitoring

### Manual Health Checks

```bash
# Test Supabase connection
curl https://ykfufejycdgwonrlbhzn.supabase.co/rest/v1/ \
  -H "apikey: $NEXT_PUBLIC_SUPABASE_ANON_KEY"

# Test HuggingFace connection
curl https://api-inference.huggingface.co/models \
  -H "Authorization: Bearer $HUGGINGFACE_API_KEY"
```

### Automatic Health Checks

Each MCP server config includes `healthCheck` settings:
- **Interval:** 30 seconds
- **Timeout:** 5 seconds
- **Alerts:** Automatic notification on failure

---

## 🔐 Security Best Practices

### API Key Management

✅ **NEVER**
- Commit API keys to repository
- Store keys in plain text
- Share keys via email/chat
- Use keys in client-side code

✅ **ALWAYS**
- Store keys in `.env.local` (git-ignored)
- Use `process.env` to access keys
- Rotate keys regularly (monthly)
- Use separate keys for dev/prod

### Rate Limiting

| Service | RPM | TPM | Notes |
|---------|-----|-----|-------|
| Supabase | 60 | - | Database queries |
| HuggingFace | 120 | 100k | API inference |

---

## 🧪 Testing & Validation

### Test Supabase MCP

```bash
# List all edge functions
npm run mcp:supabase -- list_edge_functions

# Check migrations
npm run mcp:supabase -- list_migrations

# Deploy test function
npm run mcp:supabase -- deploy_edge_function ai-chat test.ts
```

### Test HuggingFace MCP

```bash
# Generate text
npm run mcp:huggingface -- generate_text --model mistral --prompt "Hello"

# Generate embeddings
npm run mcp:huggingface -- generate_embeddings --texts "Hello world"

# Classify text
npm run mcp:huggingface -- classify_text --text "This is a booking request"
```

### Test Unified Configuration

```bash
# Validate all servers
npm run mcp:validate

# Check health
npm run mcp:health-check

# Run full test suite
npm run mcp:test-all
```

---

## 📋 Configuration Checklist

- [ ] **Supabase MCP**
  - [ ] API keys configured in `.env.local`
  - [ ] Project ID correct (ykfufejycdgwonrlbhzn)
  - [ ] Region set to eu-central-1
  - [ ] Connection tested

- [ ] **HuggingFace MCP**
  - [ ] API key configured in `.env.local`
  - [ ] Account created and verified
  - [ ] Models accessible
  - [ ] Rate limits understood

- [ ] **Unified Configuration**
  - [ ] All servers defined
  - [ ] Priorities set correctly
  - [ ] Health checks enabled
  - [ ] Fallbacks configured

---

## 🆘 Troubleshooting

### "Connection refused" Error

**Supabase:**
- Check: API URL is correct (ykfufejycdgwonrlbhzn)
- Check: API key is not expired
- Check: Firewall allows connection to Frankfurt region

**HuggingFace:**
- Check: API key is valid
- Check: Account has sufficient quota
- Check: Model is publicly available

### "Rate limit exceeded" Error

- Wait before retrying (exponential backoff)
- Reduce request frequency
- Consider upgrading plan

### "Model not found" Error

- Check: Model ID is correct
- Check: Model is publicly available
- Check: Account has access

---

## 📞 Support & Resources

| Service | Docs | Status | Support |
|---------|------|--------|---------|
| Supabase | https://supabase.com/docs/guides/ai | https://status.supabase.com | https://supabase.com/support |
| HuggingFace | https://huggingface.co/docs | https://huggingface-status.com | https://huggingface.co/support |
| Vercel | https://vercel.com/docs | https://www.vercel-status.com | https://vercel.com/support |

---

## 📚 Related Documentation

- `docs/SUPABASE_RLS_POLICIES.md` - Database security
- `docs/JWT_KEYS_MIGRATION_GUIDE.md` - Authentication
- `docs/API_EDGE_FUNCTIONS.md` - Edge Functions
- `config/supabase-email-templates.ts` - Email integration
- `config/supabase-jwt-config.ts` - JWT configuration

---

**Version:** 1.0.0 | **Status:** 🟢 Ready | **Date:** 09.12.2025

