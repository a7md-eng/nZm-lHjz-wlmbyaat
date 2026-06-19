import express, { type Express } from "express";
import cors from "cors";
import pinoHttp from "pino-http";
import path from "path";
import { fileURLToPath } from "url";
import router from "./routes";
import { logger } from "./lib/logger";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const app: Express = express();

app.use(
  pinoHttp({
    logger,
    serializers: {
      req(req) {
        return {
          id: req.id,
          method: req.method,
          url: req.url?.split("?")[0],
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
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/api", router);

// في وضع Electron/Production: خدمة الفرونت‌إند كملفات ثابتة
if (process.env["SERVE_STATIC"] === "true") {
  const resourcesPath = (process as unknown as Record<string, string>)["resourcesPath"];
  const staticPath = resourcesPath
    ? path.join(resourcesPath, "public")
    : path.join(__dirname, "..", "..", "..", "artifacts", "gaming-lounge", "dist", "public");

  app.use(express.static(staticPath));

  // SPA fallback: أي مسار غير /api يُعاد إلى index.html
  app.get(/^(?!\/api).*/, (_req, res) => {
    res.sendFile(path.join(staticPath, "index.html"));
  });
}

export default app;
