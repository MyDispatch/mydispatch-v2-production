# NeXifyAI Quick Start Guide

**Last Updated**: December 9, 2025 (Session 14)
**Status**: 🟢 Ready to Use

---

## ⚡ 60-Second Activation

### How to Activate NeXifyAI

**Option 1: Direct Chat Request**

```
@NeXifyAI help me with [your task]
```

**Option 2: Agent Switch**

```
"Switch to NeXifyAI agent"
or "Use NeXifyAI"
or select NeXifyAI from agent dropdown
```

**Option 3: Direct Task**

```
"NeXifyAI: fix company_id inconsistencies"
"NeXifyAI: add force-dynamic to all pages"
"NeXifyAI: generate deployment checklist"
```

### What Happens Next

1. **Vector Database Loads** (30-60 seconds)

   - Indexes all 20+ documentation files
   - Loads code patterns from app/
   - Parses security requirements
   - Builds knowledge base

2. **Agent Understands Your Request**

   - Determines scope & impact
   - Identifies affected files
   - Searches documentation for patterns

3. **Agent Executes**

   - Analyzes current code
   - Plans changes
   - Applies modifications (parallel batch)
   - Validates with tests

4. **Agent Reports**
   - Summary of changes
   - Validation results
   - Git commit hash
   - Next steps & recommendations

---

## 📋 Common Tasks & Exact Commands

### Task 1: Add Force-Dynamic to Pages

**Problem**: Multi-tenant cache leaks between users
**Solution**: Add `export const dynamic = 'force-dynamic'` to auth-required pages

```
@NeXifyAI add force-dynamic to all subscription-required pages

Expected Output:
✅ 5-10 files modified
✅ All pages now render fresh (no cache leaks)
✅ Build: PASSED
✅ Git committed: "feat(pages): add force-dynamic to prevent multi-tenant cache leaks"
```

### Task 2: Fix Company_ID Issues

**Problem**: company_id lookups from wrong table
**Solution**: Ensure all company_id comes from profile.company_id (denormalized)

```
@NeXifyAI fix company_id inconsistencies in middleware and API routes

Expected Output:
✅ middleware.ts corrected
✅ 5+ API routes updated
✅ All queries now correctly source company_id
✅ Git committed: "fix(auth): ensure company_id from denormalized profile column"
```

### Task 3: Implement RLS Policy

**Problem**: Need RLS for new table
**Solution**: Create RLS policy following pattern

```
@NeXifyAI create RLS policy for table 'new_table' with company_id filtering

Expected Output:
✅ Migration created (or SQL provided)
✅ RLS policy implemented
✅ SELECT/INSERT/UPDATE/DELETE policies created
✅ Validation: passed
```

### Task 4: Fix API Pattern Violations

**Problem**: API doesn't follow error handling best practices
**Solution**: Refactor to match standards from API_EDGE_FUNCTIONS.md

```
@NeXifyAI refactor app/api/[endpoint]/route.ts to best practices

Expected Output:
✅ Error handling standardized
✅ Company_ID validation added
✅ Zod schema for input validation
✅ Consistent logging/error reporting
```

### Task 5: Generate Documentation

**Problem**: Need deployment guide or technical documentation
**Solution**: Generate from codebase + documentation standards

```
@NeXifyAI generate GitHub Secrets setup guide for deployment

Expected Output:
✅ .md file created with step-by-step instructions
✅ Based on Vercel + Supabase + GitHub Actions docs
✅ Copy-paste ready commands
```

### Task 6: Security Audit

**Problem**: Need to check if security patterns are properly implemented
**Solution**: Scan code against SYSTEM_REQUIREMENTS_PROFILE.md

```
@NeXifyAI audit current code against security requirements

Expected Output:
✅ Multi-tenant isolation: VERIFIED
✅ Force-dynamic on pages: [count] correct, [count] missing
✅ RLS policies: status for each table
✅ Company_ID validation: results
✅ Recommendations: [list of gaps]
```

---

## 🎯 Agent Response Format

When NeXifyAI completes a task, you'll see:

```
🎯 REQUEST: [What you asked for]

📚 CONTEXT LOADED:
  ✓ ARCHITECTURE_MASTER.md
  ✓ copilot-instructions.md
  ✓ [other relevant docs]

🔍 ANALYSIS:
  Found X files affected
  Current state: [what we found]
  Best practices: [what we should do]

⚙️ IMPLEMENTATION:
  File 1: [changes made]
  File 2: [changes made]
  ...

✅ VALIDATION:
  ✓ pnpm build: PASSED (51s)
  ✓ pnpm lint: PASSED
  ✓ TypeScript: PASSED

📝 GIT COMMIT:
  Hash: 130fe3a
  Message: "feat: description..."

📊 SUMMARY:
  - Modified: X files
  - Added: Y lines
  - Status: ✅ COMPLETE
  - Next: [recommendations]
```

---

## ⚙️ Configuration Files

Agent configuration is stored in:

- `.github/agents/NeXifyAI.agent.md` - Core definition
- `.github/agents/NeXifyAI_Configuration.md` - Detailed documentation
- `.github/agents/NeXifyAI_System_Prompt.md` - Agent behavior & knowledge
- `.github/agents/vectordb.config.json` - Vector database config

**You don't need to modify these** - they're automatically used by the agent.

---

## 🚨 When Something Goes Wrong

### Agent Can't Find Documentation

```
"NeXifyAI: reload vector database"
(Agent reloads all indexed documentation)
```

### Agent Asks for Clarification

```
Agent will ask:
"Should I approach this as A or B?"
Just reply with your preference
```

### Need to Stop an Operation

```
"NeXifyAI: stop"
or "Cancel this task"
(Agent halts and can restart)
```

### Want to See Agent's Reasoning

```
"NeXifyAI: explain your approach for this"
(Agent shows step-by-step thinking)
```

---

## 📚 Knowledge Base Features

### What NeXifyAI Knows

**Architecture & Design** (TIER 1 - Critical)

- ✅ 3-layer multi-tenant isolation
- ✅ Force-dynamic requirements
- ✅ Company_ID handling rules
- ✅ RLS policy patterns
- ✅ Auth flow details

**Implementation Patterns** (TIER 2 - Standard)

- ✅ Error handling conventions
- ✅ API route structure
- ✅ Zod validation patterns
- ✅ Realtime subscriptions
- ✅ Stripe integration

**Reference Materials** (TIER 3 - Reference)

- ✅ All 20+ documentation files
- ✅ Code examples (100+)
- ✅ Architecture diagrams (12+)
- ✅ Security audit results
- ✅ Performance metrics

---

## 💡 Pro Tips

### 1. Be Specific in Requests

```
❌ "Fix this page"
✅ "Add force-dynamic to app/statistiken/page.tsx"

❌ "Make it more secure"
✅ "Audit against SYSTEM_REQUIREMENTS_PROFILE.md and report gaps"
```

### 2. Reference Documentation

```
✅ "Fix company_id per copilot-instructions.md"
✅ "Implement RLS following DATABASE_SCHEMA.md pattern"
(Agent knows exactly what you mean)
```

### 3. Ask for Batch Operations

```
✅ "Add force-dynamic to these 5 pages: [list]"
✅ "Fix company_id in middleware + 3 API routes"
(Agent batches and executes efficiently)
```

### 4. Request Validation

```
✅ "Fix X and validate with full test suite"
✅ "Refactor Y and report security gaps"
(Agent includes comprehensive validation)
```

---

## 🔐 Safety Reminders

Agent WILL:

- ✅ Ask before destructive changes
- ✅ Validate all changes before committing
- ✅ Provide detailed explanations
- ✅ Suggest best practices
- ✅ Create git commits with clear messages

Agent WON'T:

- ❌ Delete files without permission
- ❌ Deploy to production automatically
- ❌ Modify secrets or credentials
- ❌ Skip validation steps
- ❌ Override safety constraints

---

## 📊 Performance Expectations

| Operation       | Expected Time |
| --------------- | ------------- |
| Load vector DB  | 30-60 sec     |
| Analyze request | <30 sec       |
| Execute changes | Variable      |
| Validate        | <2 min        |
| Git commit      | <1 min        |
| **Total**       | **<5 min**    |

---

## 🎓 Example Session

### You Say:

```
@NeXifyAI make sure all subscription-required pages have force-dynamic
```

### Agent Does:

1. Loads vector DB (50 sec)
2. Analyzes middleware.ts for subscription routes
3. Finds pages missing force-dynamic
4. Creates batch edit plan
5. Applies changes (parallel)
6. Runs validation (pnpm build, lint)
7. Commits to git
8. Reports results

### Agent Says:

```
🎯 REQUEST: Add force-dynamic to subscription-required pages

📚 CONTEXT LOADED:
  ✓ middleware.ts (subscription route list)
  ✓ COMPONENT_PATTERNS.md (force-dynamic requirement)

🔍 ANALYSIS:
  Found 5 subscription-required pages without force-dynamic:
  - app/statistiken/page.tsx
  - app/kunden-portal/page.tsx
  - [3 more]

⚙️ IMPLEMENTATION:
  Added 'export const dynamic = 'force-dynamic'' to 5 files

✅ VALIDATION:
  ✓ pnpm build: PASSED (51s)
  ✓ pnpm lint: PASSED (17 acceptable errors)
  ✓ TypeScript: PASSED (0 errors)

📝 GIT COMMIT:
  Hash: 3f8c5k2a
  "feat(pages): add force-dynamic to all subscription-required pages

  Prevents cache leaks between multi-tenant users.
  Ensures fresh data per user per request.
  Reference: COMPONENT_PATTERNS.md, Session 13 Analysis"

📊 SUMMARY:
  ✅ 5 files modified
  ✅ 5 exports added
  ✅ Build validation: PASSED
  ✅ Ready for production
```

---

## 🚀 Next Steps

1. **Try a simple task**

   ```
   @NeXifyAI generate a checklist for adding a new feature
   ```

2. **Try a code fix**

   ```
   @NeXifyAI add force-dynamic to app/statistiken/page.tsx
   ```

3. **Try an audit**

   ```
   @NeXifyAI audit app/api/shifts/route.ts against best practices
   ```

4. **Try documentation**
   ```
   @NeXifyAI create a guide for setting up GitHub Secrets
   ```

---

## 📞 Getting Help

**From NeXifyAI directly:**

```
"NeXifyAI: what documentation is most relevant here?"
"Show me the context you loaded"
"Explain your approach step by step"
"List all files you'll modify"
```

**From documentation:**

- `.github/agents/NeXifyAI_Configuration.md` - Full documentation
- `.github/agents/NeXifyAI_System_Prompt.md` - Agent behavior spec
- `docs/INDEX.md` - All MyDispatch documentation

---

**Version**: 1.0.0
**Created**: Session 14
**Status**: 🟢 Ready to Use
**Last Updated**: December 9, 2025
