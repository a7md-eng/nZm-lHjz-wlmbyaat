const { app, BrowserWindow, shell } = require("electron");
const { spawn } = require("child_process");
const path = require("path");
const http = require("http");

let mainWindow = null;
let serverProcess = null;
const SERVER_PORT = 5050;

function waitForServer(url, retries = 40, delay = 500) {
  return new Promise((resolve, reject) => {
    const attempt = (n) => {
      http
        .get(url, (res) => {
          if (res.statusCode < 500) resolve();
          else if (n > 0) setTimeout(() => attempt(n - 1), delay);
          else reject(new Error("Server failed to start"));
        })
        .on("error", () => {
          if (n > 0) setTimeout(() => attempt(n - 1), delay);
          else reject(new Error("Server not reachable"));
        });
    };
    attempt(retries);
  });
}

function startServer() {
  const serverScript = app.isPackaged
    ? path.join(process.resourcesPath, "server", "index.mjs")
    : path.join(__dirname, "..", "artifacts", "api-server", "dist", "index.mjs");

  const dbUrl =
    process.env.DATABASE_URL ||
    `postgresql://postgres:postgres@localhost:5432/gaming_lounge`;

  serverProcess = spawn(process.execPath, [serverScript], {
    env: {
      ...process.env,
      PORT: String(SERVER_PORT),
      DATABASE_URL: dbUrl,
      NODE_ENV: "production",
      SERVE_STATIC: "true",
    },
    stdio: ["ignore", "pipe", "pipe"],
  });

  serverProcess.stdout.on("data", (d) => console.log("[server]", d.toString().trim()));
  serverProcess.stderr.on("data", (d) => console.error("[server]", d.toString().trim()));
  serverProcess.on("exit", (code) => console.log("[server] exited with code", code));
}

async function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 900,
    minWidth: 1024,
    minHeight: 700,
    title: "Gaming Lounge POS",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
    backgroundColor: "#0f172a",
    show: false,
    autoHideMenuBar: true,
  });

  mainWindow.once("ready-to-show", () => mainWindow.show());

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url);
    return { action: "deny" };
  });

  try {
    await waitForServer(`http://localhost:${SERVER_PORT}/api/healthz`);
    mainWindow.loadURL(`http://localhost:${SERVER_PORT}/`);
  } catch {
    mainWindow.loadFile(path.join(__dirname, "error.html"));
  }
}

app.whenReady().then(async () => {
  startServer();
  await createWindow();

  app.on("activate", async () => {
    if (BrowserWindow.getAllWindows().length === 0) await createWindow();
  });
});

app.on("window-all-closed", () => {
  if (serverProcess) {
    serverProcess.kill("SIGTERM");
    serverProcess = null;
  }
  if (process.platform !== "darwin") app.quit();
});
