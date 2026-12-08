import { Hono } from "hono";
import { describe, expect, it } from "vite-plus/test";
import { mcpWellKnownRoutes } from "../../apps/api/src/mcp/well-known";

const baseUrl = "https://kaneo.example";
const app = new Hono();
app.route("/", mcpWellKnownRoutes(baseUrl));

const protectedResource = {
  resource: `${baseUrl}/api/mcp`,
  authorization_servers: [`${baseUrl}/api`],
};

const authorizationServer = {
  issuer: `${baseUrl}/api`,
  authorization_endpoint: `${baseUrl}/api/mcp/authorize`,
  token_endpoint: `${baseUrl}/api/mcp/token`,
  registration_endpoint: `${baseUrl}/api/mcp/register`,
  response_types_supported: ["code"],
  grant_types_supported: ["authorization_code"],
  code_challenge_methods_supported: ["S256"],
  token_endpoint_auth_methods_supported: ["none"],
};

describe("MCP well-known discovery", () => {
  it("serves the protected resource metadata at the origin", async () => {
    const response = await app.request("/.well-known/oauth-protected-resource");
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(protectedResource);
  });

  it("keeps the path-specific protected resource metadata", async () => {
    const response = await app.request(
      "/.well-known/oauth-protected-resource/api/mcp",
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(protectedResource);
  });

  it("serves the authorization server metadata at the origin", async () => {
    const response = await app.request(
      "/.well-known/oauth-authorization-server",
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(authorizationServer);
  });

  it("keeps the path-specific authorization server metadata", async () => {
    const response = await app.request(
      "/.well-known/oauth-authorization-server/api",
    );
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual(authorizationServer);
  });
});
