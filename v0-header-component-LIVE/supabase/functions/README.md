# Supabase Edge Functions

This directory contains all Supabase Edge Functions that serve as the backend API layer for MyDispatch.

## Functions Overview

### `/auth/create-driver`

- **Method**: POST
- **Auth**: Required (admin only)
- **Description**: Creates a new driver account and associated profile
- **Body**:
  ```json
  {
    "email": "driver@example.com",
    "password": "secure_password",
    "firstName": "John",
    "lastName": "Doe",
    "phoneNumber": "555-1234"
  }
  ```

### `/ai-chat`

- **Method**: POST
- **Auth**: Required (any authenticated user)
- **Description**: Processes user messages through AI chat interface for portal support
- **Body**:
  ```json
  {
    "message": "How do I track my delivery?",
    "conversationId": "conv_123",
    "portalType": "customer|driver|admin"
  }
  ```

### `/team/invite`

- **Method**: POST
- **Auth**: Required (team admin only)
- **Description**: Sends team member invitation
- **Body**:
  ```json
  {
    "inviteeEmail": "newmember@example.com",
    "role": "admin|member|viewer",
    "teamId": "team_123"
  }
  ```

### `/webhooks/stripe`

- **Method**: POST
- **Auth**: Stripe signature verification
- **Description**: Handles Stripe webhook events for payments
- **Events Handled**:
  - `charge.failed`
  - `charge.succeeded`
  - `customer.subscription.updated`
  - `customer.subscription.deleted`

## Local Development

### Prerequisites

- Deno installed
- Supabase CLI installed: `npm install -g supabase`

### Setup

```bash
# Start local Supabase
supabase start

# Deploy functions locally
supabase functions deploy --no-verify-jwt auth/create-driver
supabase functions deploy --no-verify-jwt ai-chat
supabase functions deploy --no-verify-jwt team/invite
supabase functions deploy --no-verify-jwt webhooks/stripe
```

### Testing

```bash
# Test a function locally
curl -X POST http://localhost:54321/functions/v1/auth/create-driver \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "test",
    "firstName": "Test",
    "lastName": "User"
  }'
```

## Environment Variables

Set these in your Supabase project dashboard or `.env.local`:

- `SUPABASE_URL`: Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY`: Service role key (for admin operations)
- `OPENAI_API_KEY`: OpenAI API key (for AI chat)
- `STRIPE_WEBHOOK_SECRET`: Stripe webhook signing secret

## Production Deployment

Functions are automatically deployed to production when pushing to the main branch (via GitHub Actions).

To manually deploy:

```bash
supabase functions deploy auth/create-driver --project-ref ykfufejycdgwonrlbhzn
```

## Migration from Next.js API Routes

The following Next.js API routes have been migrated or should be migrated to Supabase Functions:

- ✅ `app/api/auth/create-driver` → `/auth/create-driver`
- ✅ `app/api/ai/chat` → `/ai-chat`
- ✅ `app/api/team/invite` → `/team/invite`
- ✅ `app/api/webhooks/stripe` → `/webhooks/stripe`
- ⏳ `app/api/cron/*` → PostgreSQL cron jobs (via Supabase)
- ⏳ `app/api/email/send` → Edge Function (pending)
- ⏳ `app/api/billing-portal` → Edge Function (pending)

## References

- [Supabase Edge Functions Docs](https://supabase.com/docs/guides/functions)
- [Deno Runtime Documentation](https://docs.deno.com/)
- [Stripe Webhooks](https://stripe.com/docs/webhooks)
