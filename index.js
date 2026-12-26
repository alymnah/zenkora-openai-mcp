import express from "express";
import OpenAI from "openai";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { z } from "zod";

if (!process.env.OPENAI_API_KEY) {
  console.error("Missing OPENAI_API_KEY environment variable");
  process.exit(1);
}
if (!process.env.MCP_ACCESS_TOKEN) {
  console.error("Missing MCP_ACCESS_TOKEN environment variable");
  process.exit(1);
}

const app = express();
app.use(express.json({ limit: "1mb" }));

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

function authenticate(req, res, next) {
  const expected = process.env.MCP_ACCESS_TOKEN;
  const header = req.headers.authorization || "";
  if (header !== `Bearer ${expected}`) {
    return res.status(401).json({ error: "Unauthorized" });
  }
  next();
}

app.get("/", (_req, res) => {
  res.status(200).send("ZENKORA OpenAI MCP is running.");
});

app.post("/mcp", authenticate, async (req, res) => {
  const server = new McpServer({
    name: "zenkora-openai-mcp",
    version: "1.0.1"
  });

  server.registerTool(
    "ask_openai",
    {
      description: "Ask OpenAI to review scripts, stories, characters, and production plans.",
      inputSchema: {
        prompt: z.string().min(1).max(12000)
      }
    },
    async ({ prompt }) => {
      try {
        const response = await openai.responses.create({
          model: process.env.OPENAI_MODEL || "gpt-6.3-astra",
          input: prompt
        });
        return {
          content: [{ type: "text", text: response.output_text || "No text response." }]
        };
      } catch (error) {
        console.error("OpenAI API error:", error);
        return {
          isError: true,
          content: [{ type: "text", text: "OpenAI API error: " + error.message }]
        };
      }
    }
  );

  const transport = new StreamableHTTPServerTransport({
    sessionIdGenerator: undefined
  });

  try {
    await server.connect(transport);
    await transport.handleRequest(req, res, req.body);
  } catch (error) {
    console.error("MCP request error:", error);
    if (!res.headersSent) res.status(500).json({ error: "MCP server error" });
  } finally {
    res.on("close", () => {
      transport.close();
      server.close();
    });
  }
});

const port = Number(process.env.PORT || 10000);
app.listen(port, "0.0.0.0", () => {
  console.log(`ZENKORA MCP server listening on port ${port}`);
});
