import { Hono } from "hono";

// One source for the discovery documents: the MCP router mounts them under
// /api and `mcpWellKnownRoutes` mounts the same payloads at the server root.
export function protectedResourceMetadata(baseUrl: string) {
  return {
    resource: `${baseUrl}/api/mcp`,
    authorization_servers: [`${baseUrl}/api`],
  };
}

export function authorizationServerMetadata(baseUrl: string) {
  return {
    issuer: `${baseUrl}/api`,
    authorization_endpoint: `${baseUrl}/api/mcp/authorize`,
    token_endpoint: `${baseUrl}/api/mcp/token`,
    registration_endpoint: `${baseUrl}/api/mcp/register`,
    response_types_supported: ["code"],
    grant_types_supported: ["authorization_code"],
    code_challenge_methods_supported: ["S256"],
    token_endpoint_auth_methods_supported: ["none"],
  };
}

export function mcpWellKnownRoutes(baseUrl: string) {
  const wellKnown = new Hono();

  // Origin-level aliases: some MCP clients discover the protected resource and
  // authorization server from the origin instead of inserting the resource
  // path into the well-known URL (RFC 9728 / RFC 8414).
  wellKnown.get("/.well-known/oauth-protected-resource", (c) =>
    c.json(protectedResourceMetadata(baseUrl)),
  );

  wellKnown.get("/.well-known/oauth-protected-resource/api/mcp", (c) =>
    c.json(protectedResourceMetadata(baseUrl)),
  );

  wellKnown.get("/.well-known/oauth-authorization-server", (c) =>
    c.json(authorizationServerMetadata(baseUrl)),
  );

  wellKnown.get("/.well-known/oauth-authorization-server/api", (c) =>
    c.json(authorizationServerMetadata(baseUrl)),
  );

  return wellKnown;
}
