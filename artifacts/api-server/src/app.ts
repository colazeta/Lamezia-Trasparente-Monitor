import { devicePush } from "./routes/devicePush";
import express, {
  type Express,
  type Request,
  type Response,
  type NextFunction,
} from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import { clerkMiddleware } from "@clerk/express";
import { publishableKeyFromHost } from "@clerk/shared/keys";
import { HealthCheckResponse } from "@workspace/api-zod";
import {
  CLERK_PROXY_PATH,
  clerkProxyMiddleware,
  getClerkProxyHost,
} from "./middlewares/clerkProxyMiddleware";
import router from "./routes";
import changeSentinelRouter from "./routes/changeSentinel";
import mcpRouter from "./routes/mcp";
import { logger } from "./lib/logger";
import { getMigrationHealth } from "./lib/migrationStatus";
import { sourceSnapshotStartup } from "./lib/sourceSnapshotRuntime";
import { createOperationalHealthRouter } from "./routes/operationalHealth";
import { guardLegacySedute, legacySedutePath } from "./middlewares/guardLegacySedute";
import { requireClerkConfiguration } from "./middlewares/requireClerkConfiguration";

const app: Express = express();

app.set("trust proxy", true);

// The retired report endpoint must run before request logging and body parsers.
app.use(guardLegacySedute);

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        const path = req.url?.split("?")[0];
        return {
          id: req.id,
          method: req.method,
          url: path && legacySedutePath(path) ? "[percorso riservato]" : path,
        };
      },
      res(res) {
        return {
          statusCode: res.statusCode,
        };
      },
    },
  }),
);

app.get("/api/healthz", (_req: Request, res: Response) => {
  const data = HealthCheckResponse.parse({ status: "ok" });
  res.json(data);
});

// Operational readiness must remain observable while private auth is missing.
app.use(
  "/api/healthz",
  createOperationalHealthRouter({
    migrations: getMigrationHealth,
    snapshots: sourceSnapshotStartup.getState,
    logError: () => logger.error("Failed to read database migration readiness"),
  }),
);

// Clerk proxy must be before body parsers (streams raw bytes)
app.use(CLERK_PROXY_PATH, clerkProxyMiddleware());

app.use(cors({ credentials: true, origin: true }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// The sentinel receiver has its own dedicated high-entropy authentication and
// must not depend on editorial Clerk credentials. Keeping this single route
// before clerkMiddleware also lets the fail-closed receiver operate in worker/
// integration environments where Clerk is intentionally not configured.
app.use("/api/device-push", devicePush);
app.use("/api", changeSentinelRouter);

// The public MCP surface is deliberately independent of editorial Clerk state.
// It exposes only the same public-safe projections as the public REST API and
// must remain usable by external MCP clients without a browser session.
app.use("/api/mcp", mcpRouter);

// Clerk session middleware — resolves key from host for multi-domain support
app.use(requireClerkConfiguration);
app.use(
  clerkMiddleware((req) => ({
    publishableKey: publishableKeyFromHost(
      getClerkProxyHost(req) ?? "",
      process.env.CLERK_PUBLISHABLE_KEY,
    ),
  })),
);

app.use("/api", router);

app.use((err: unknown, req: Request, res: Response, _next: NextFunction) => {
  // JSON parsing and DB errors can carry the original body or SQL values.
  if (legacySedutePath(req.path)) {
    req.log?.error("Errore nella consultazione istituzionale");
  } else {
    req.log?.error({ err }, "Unhandled request error");
  }
  if (res.headersSent) {
    return;
  }
  res.status(500).json({ error: "Errore interno del server" });
});

export default app;
