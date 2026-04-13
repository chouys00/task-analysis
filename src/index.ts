import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";
import { AuthSession, loadAuthConfig } from "./auth.js";
import { fetchPage } from "./fetcher.js";

const config = loadAuthConfig();
const session = new AuthSession(config);

const server = new McpServer({
  name: "web-fetcher",
  version: "1.0.0",
});

server.tool(
  "fetch_page",
  `Fetch a page from ${config.baseUrl} with authentication and return its content as Markdown`,
  { url: z.string().url().describe("The full URL to fetch") },
  async ({ url }) => {
    try {
      const result = await fetchPage(session, url);
      const content = `# ${result.title}\n\n> Source: ${result.url}\n\n${result.markdown}`;
      return { content: [{ type: "text" as const, text: content }] };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      return {
        content: [{ type: "text" as const, text: `Error: ${message}` }],
        isError: true,
      };
    }
  },
);

server.tool(
  "check_login",
  "Check the current login/session status",
  async () => {
    try {
      const status = await session.checkSession();
      const lines = [
        `Logged in: ${status.loggedIn}`,
        `Cookies: ${status.cookieCount}`,
        ...status.cookies.map((c) => `  - ${c}`),
      ];
      return { content: [{ type: "text" as const, text: lines.join("\n") }] };
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Unknown error";
      return {
        content: [{ type: "text" as const, text: `Error: ${message}` }],
        isError: true,
      };
    }
  },
);

const transport = new StdioServerTransport();
await server.connect(transport);
