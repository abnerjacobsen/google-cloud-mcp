import { createServer, IncomingMessage, ServerResponse } from "http";
import { createApp, toNodeListener, eventHandler, readBody } from "h3";
import { StreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/streamableHttp.js";
import { logger } from "./logger.js";

export function startHttpServer(
  transport: StreamableHTTPServerTransport,
  port: number,
) {
  const app = createApp();

  app.use(
    "/mcp",
    eventHandler(async (event) => {
      const req = event.node.req as IncomingMessage;
      const res = event.node.res as ServerResponse;
      const body = await readBody(event);
      transport.handleRequest(req, res, body);
    }),
  );

  const server = createServer(toNodeListener(app)).listen(port);

  server.on("listening", () => {
    logger.info(`HTTP server listening on port ${port}`);
  });

  server.on("error", (error) => {
    logger.error(`HTTP server error: ${error.message}`);
  });

  return server;
}
