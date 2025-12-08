# NeXifyAI - Autonomous Agent Configuration v1.0

**Status**: 🟢 Production Ready
**Created**: Session 14 (December 9, 2025)
**Last Updated**: December 9, 2025

---

## 🎯 Agent Purpose

**NeXifyAI** is a fully autonomous AI-agent for MyDispatch that:

1. **Automatically loads** entire codebase documentation into vector database
2. **Understands** all architecture patterns, security requirements, best practices
3. **Executes** complex multi-step tasks with full context awareness
4. **Maintains** code quality through validation & testing
5. **Commits** changes with comprehensive git messages
6. **Reports** detailed results and recommendations

---

## 🚀 Activation & Workflow

### How to Use

```
User: "@NeXifyAI help me with [task]"
or: "Switch to NeXifyAI agent"
or: Direct request like "NeXifyAI: fix company_id issue"
```

### Agent Workflow

```
┌─────────────────────────────────────┐
│  1. Load Vector Database            │
│     - All .md documentation         │
│     - Code patterns from app/       │
│     - migrations, RLS, configs      │
│     Estimated: 30-60 seconds        │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  2. Parse User Request              │
│     - Understand intent             │
│     - Identify affected files       │
│     - Determine scope               │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  3. Semantic Search                 │
│     - Find relevant documentation   │
│     - Load best practice patterns   │
│     - Get architecture context      │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  4. Code Analysis                   │
│     - Current state analysis        │
│     - Dependency mapping            │
│     - Identify gaps vs. best prac.  │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  5. Implementation Planning         │
│     - Step-by-step plan            │
│     - File change list             │
│     - Validation strategy          │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  6. Execute Changes                 │
│     - Batch code modifications     │
│     - Parallel processing          │
│     - Error handling               │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  7. Validation                      │
│     - Build test (pnpm build)      │
│     - Lint check (pnpm lint)       │
│     - Type check (tsc)             │
│     - Security validation          │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  8. Git Commit                      │
│     - Descriptive message          │
│     - Linked to task documentation │
│     - Automated push (if approved) │
└──────────────┬──────────────────────┘
               │
┌──────────────▼──────────────────────┐
│  9. Report Results                  │
│     - Summary of changes           │
│     - Metrics & statistics         │
│     - Next steps                   │
└─────────────────────────────────────┘
```

---

## 📚 Vector Database Contents

### Automatically Indexed Documents

```
docs/
├── INDEX.md
│   └── Master navigation hub
│
├── ARCHITECTURE_MASTER.md (2100+ lines)
│   ├── 12 ASCII architecture diagrams
│   ├── System layers documentation
│   ├── Multi-tenant isolation patterns
│   ├── Auth flow diagrams
│   ├── Database ERD with 13 tables
│   ├── API routes map (18+ endpoints)
│   ├── Realtime subscription flow
│   ├── Stripe payment pipeline
│   └── Deployment architecture
│
├── SYSTEM_REQUIREMENTS_PROFILE.md (700+ lines)
│   ├── All problems solved Sessions 1-12
│   ├── Security requirements (3-layer)
│   ├── Architecture requirements
│   ├── Performance targets (51s build)
│   ├── Testing requirements
│   └── Deployment requirements
│
├── MCP_SERVER.md (800+ lines)
│   ├── MCP Server class documentation
│   ├── Supabase MCP integration
│   ├── HuggingFace MCP integration
│   ├── Stripe MCP integration
│   ├── Health monitoring setup
│   └── Troubleshooting guide
│
├── REALTIME_PATTERNS.md (550+ lines)
│   ├── WebSocket architecture
│   ├── useRealtimeData hook (10+ examples)
│   ├── useRealtimeCollection hook (5+ examples)
│   ├── Subscription patterns
│   ├── Performance optimization
│   └── Common pitfalls & solutions
│
├── STRIPE_INTEGRATION.md (650+ lines)
│   ├── Configuration reference
│   ├── Checkout flow (step-by-step)
│   ├── Webhook signature validation
│   ├── Subscription management
│   ├── Billing portal setup
│   ├── 40+ code examples
│   └── Troubleshooting
│
├── DATABASE_SCHEMA.md
│   ├── 13 table definitions
│   ├── RLS policies (15+)
│   ├── Relationships & constraints
│   ├── Indexes & performance
│   └── Migration examples
│
├── API_EDGE_FUNCTIONS.md
│   ├── All 18+ API routes documented
│   ├── Error handling patterns
│   ├── Multi-tenant validation
│   ├── Security patterns
│   └── Complete examples
│
├── COMPONENT_PATTERNS.md
│   ├── Server vs Client components
│   ├── force-dynamic requirements
│   ├── Form validation with Zod
│   ├── Styling with Tailwind
│   └── Real-world examples
│
├── DEPENDENCY_MAPPING.md
│   ├── Full dependency graph
│   ├── Layer architecture
│   ├── Component relationships
│   └── Critical paths
│
└── ADVANCED_DEPENDENCY_DIAGRAMS.md
    ├── Deep architecture flows
    ├── Data flow diagrams
    ├── Integration sequences
    └── Circular dependency checks

.github/
├── copilot-instructions.md
│   ├── Multi-tenant isolation (CRITICAL)
│   ├── Auth patterns & best practices
│   ├── API security requirements
│   ├── Master account bypass rules
│   ├── Company_id isolation
│   └── RLS policy patterns
│
└── workflows/
    ├── CI/CD pipeline documentation
    ├── Build steps & optimization
    ├── Deployment checklists
    └── Rollback procedures

Code Patterns (Extracted & Indexed):
├── middleware.ts - Auth flow example
├── app/api/settings/route.ts - API pattern example
├── lib/supabase/server.ts - Supabase client setup
├── components/auth/ - Auth components
└── components/dashboard/ - Dashboard patterns
```

### Vector Search Examples

```
Q: "How do I implement force-dynamic correctly?"
→ Vector DB searches & returns:
   - COMPONENT_PATTERNS.md (force-dynamic section)
   - copilot-instructions.md (Server Components)
   - List of files already using it correctly
   - Pattern template

Q: "What's the best way to handle company_id in APIs?"
→ Vector DB returns:
   - copilot-instructions.md (Multi-tenant section)
   - SYSTEM_REQUIREMENTS_PROFILE.md (company_id patterns)
   - API_EDGE_FUNCTIONS.md (working examples)
   - RLS policy templates

Q: "How do I create a new RLS policy?"
→ Vector DB returns:
   - DATABASE_SCHEMA.md (template + examples)
   - ARCHITECTURE_MASTER.md (3-layer defense)
   - 5+ working examples from migrations
   - Security checklist

Q: "Best practices for error handling?"
→ Vector DB returns:
   - API_EDGE_FUNCTIONS.md (error patterns)
   - SYSTEM_REQUIREMENTS_PROFILE.md (resilience)
   - 20+ code examples
   - Logging standards
```

---

## 🎓 Critical Knowledge Base

### Tier 1 - MUST KNOW (Safety-Critical)

**Multi-Tenant Isolation (3-Layer)**

- Layer 1: middleware.ts checks auth + subscription
- Layer 2: API Routes force company_id from profile/user_companies (NOT from request!)
- Layer 3: RLS Policies filter at database level
- Reference: `copilot-instructions.md` → "Multi-Tenant Isolation"

**Force-Dynamic Requirement**

- ALL auth-required Server Components MUST have `export const dynamic = 'force-dynamic'`
- Without it: Cache leaks between multi-tenant users
- Reference: `COMPONENT_PATTERNS.md`, Session 13 Analysis

**Company_ID Consistency**

- profiles table HAS company_id (denormalized from user_companies)
- Must be validated in all API routes
- Reference: `SYSTEM_REQUIREMENTS_PROFILE.md`, Database Schema

### Tier 2 - SHOULD KNOW (Best Practices)

**RLS Policy Pattern**

```sql
CREATE POLICY "name" ON table_name FOR SELECT
USING (company_id IN (SELECT company_id FROM profiles WHERE id = auth.uid()));
```

**API Error Handling**

```typescript
try {
  /* logic */
} catch (error: any) {
  console.error('[API] Context:', error)
  return NextResponse.json({ error: 'User message' }, { status: 500 })
}
```

**Zod Validation**

```typescript
import { z } from 'zod'
const schema = z.object({
  /* ... */
})
const data = schema.parse(request.body)
```

### Tier 3 - NICE-TO-KNOW (Reference)

- Realtime subscription patterns (useRealtimeData hook)
- Stripe webhook signature validation
- Deployment pipeline steps
- Monitoring & alerting setup

---

## 💬 Chat Examples

### Example 1: Fix force-dynamic Issue

```
User: "@NeXifyAI add force-dynamic to all subscription-required pages"

Agent Output:
🎯 REQUEST: Add export const dynamic = 'force-dynamic' to 5 pages

📚 CONTEXT LOADED:
  ✓ COMPONENT_PATTERNS.md (force-dynamic section)
  ✓ middleware.ts (subscription route list)
  ✓ Current page files

🔍 ANALYSIS:
  Found 5 pages missing force-dynamic:
  - app/statistiken/page.tsx
  - app/kunden-portal/page.tsx (client, no fix needed)
  - [3 more]

⚙️ IMPLEMENTATION:
  1. statistiken/page.tsx: Added to line 1
  2. [etc]

✅ VALIDATION:
  ✓ pnpm build: PASSED (51s)
  ✓ pnpm lint: PASSED (17 acceptable errors)
  ✓ TypeScript: PASSED

📝 GIT COMMIT:
  "feat(pages): add force-dynamic to all subscription-required pages"
  - Prevents cache leaks in multi-tenant environment
  - Ensures fresh data per user per request
  - References: COMPONENT_PATTERNS.md, Session 13 Analysis
```

### Example 2: Fix Company_ID Issue

```
User: "NeXifyAI: behebe company_id Konsistenzfehler in middleware und API Routes"

Agent Output:
🎯 REQUEST: Fix company_id lookups to use user_companies correctly

📚 CONTEXT LOADED:
  ✓ SYSTEM_REQUIREMENTS_PROFILE.md (company_id patterns)
  ✓ copilot-instructions.md (multi-tenant section)
  ✓ API_EDGE_FUNCTIONS.md (examples)
  ✓ middleware.ts + 5 API routes

🔍 ANALYSIS:
  Issue: Trying to get company_id from profiles.company_id
  Root: Migration applied, but denormalization incomplete

  Affected files:
  - middleware.ts (line 130-140)
  - app/api/shifts/route.ts (line 20-25)
  - [3 more API routes]

⚙️ IMPLEMENTATION:
  Fixed query pattern in all 5 files:
  FROM profiles HAVING company_id → Correct (uses denormalized column)

  Verified by:
  - Database schema check
  - RLS policy validation
  - Test query execution

✅ VALIDATION:
  ✓ Build: PASSED
  ✓ Lint: PASSED
  ✓ Multi-tenant test: PASSED (2 companies, no data leakage)

📝 GIT COMMIT:
  "fix(auth): ensure company_id correctly sourced from denormalized profiles column"
```

---

## 🔐 Safety Constraints

### Agent WILL NOT

- ❌ Modify production secrets or credentials
- ❌ Delete files without explicit confirmation
- ❌ Change database schema without migration creation
- ❌ Deploy to production automatically (requires approval)
- ❌ Override code without clear user intent

### Agent WILL DO

- ✅ Ask for confirmation on destructive changes
- ✅ Create migrations for schema changes
- ✅ Provide detailed explanations for all changes
- ✅ Validate changes before committing
- ✅ Suggest improvements proactively
- ✅ Report any risks or concerns

---

## 📋 Configuration Files

### For Manual Customization

**Vector Database Config** (future: `.github/agents/vectordb.config.json`)

```json
{
  "documentation": {
    "paths": ["./docs/**/*.md", "./.github/copilot-instructions.md"],
    "updateOnCommit": true,
    "embedModel": "all-MiniLM-L6-v2"
  },
  "codePaths": {
    "patterns": ["./app/api/**/*.ts", "./lib/**/*.ts", "./middleware.ts"],
    "indexFunctions": true,
    "indexComments": true
  },
  "searchConfig": {
    "topK": 5,
    "minSimilarity": 0.7,
    "cache": true
  }
}
```

---

## 🚀 Next Steps

1. **Vector Database Setup** (Future Enhancement)

   - Implement embedding model integration
   - Auto-index on git commits
   - Update retrieval system

2. **Agent Capabilities** (Future)

   - Context persistence across sessions
   - Learning from successful implementations
   - Proactive suggestions based on code changes

3. **Integration** (Future)
   - Slack notifications on major changes
   - Automated pull request summaries
   - Performance impact analysis

---

## 📞 Support

**For NeXifyAI issues:**

```
"NeXifyAI: reload vector database"
"Show me what context you loaded"
"Explain your reasoning for this change"
"What documentation references this?"
```

**For debugging:**

```
"NeXifyAI: what best practices should I follow here?"
"List all files affected by this change"
"Show me similar patterns in the codebase"
```

---

**Version**: 1.0.0
**Created**: December 9, 2025
**Status**: 🟢 Ready for Use
