/**
 * MCP Configuration Index
 * Re-exports alle MCP-bezogenen Utilities
 */

export {
  MCPManager,
  mcpManager,
  getSupabaseProjectRef,
  getSupabaseUrl,
  getMasterAccountEmail,
  getStripeProducts,
  type MCPServer,
  type MCPConnection,
  type HealthCheckEndpoint,
} from './mcp-manager'
