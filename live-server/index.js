const http = require("http");
const fs = require("fs");
const path = require("path");
const { Transform } = require("stream");
const WebSocket = require("ws");

const PORT = Number(process.env.LIVE_PORT || 3000);
const ROOT = path.resolve(process.env.LIVE_ROOT || path.join(__dirname, "..", "public"));
const WS_PATH = "/__live";

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".txt": "text/plain; charset=utf-8"
};

const liveReloadScript = `\n<script>(function(){\n  var wsUrl = (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '${WS_PATH}';\n  var socket = new WebSocket(wsUrl);\n  socket.onmessage = function(){ location.reload(); };\n  socket.onclose = function(){\n    // Try to reconnect every second
    var retry = setInterval(function(){\n      var s = new WebSocket(wsUrl);\n      s.onmessage = function(){ location.reload(); };\n      s.onopen = function(){ clearInterval(retry); socket = s; };\n    }, 1000);\n  };\n})();</script>\n`;

class InjectLiveReload extends Transform {
  constructor(script) {
    super();
    this.script = script;
    this.buffer = "";
    this.injected = false;
  }

  _transform(chunk, _enc, cb) {
    const data = this.buffer + chunk.toString("utf8");

    if (!this.injected) {
      const lower = data.toLowerCase();
      const idx = lower.indexOf("</body>");

      if (idx !== -1) {
        this.injected = true;
        const before = data.slice(0, idx);
        const after = data.slice(idx);
        this.push(before + this.script + after);
        this.buffer = "";
        return cb();
      }

      const keep = 32; // keep tail to catch split </body>
      if (data.length > keep) {
        this.push(data.slice(0, data.length - keep));
        this.buffer = data.slice(data.length - keep);
      } else {
        this.buffer = data;
      }
      return cb();
    }

    this.push(data);
    this.buffer = "";
    cb();
  }

  _flush(cb) {
    if (this.buffer) this.push(this.buffer);
    cb();
  }
}

function safeJoin(root, requestPath) {
  const decoded = decodeURIComponent(requestPath);
  const joined = path.join(root, decoded);
  const resolved = path.resolve(joined);
  if (!resolved.startsWith(root)) return null;
  return resolved;
}

function getContentType(filePath) {
  return MIME_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream";
}

const server = http.createServer((req, res) => {
  const urlPath = new URL(req.url, `http://${req.headers.host}`).pathname;

  if (urlPath === WS_PATH) {
    res.writeHead(426, { "Content-Type": "text/plain" });
    res.end("Upgrade Required");
    return;
  }

  let filePath = safeJoin(ROOT, urlPath);
  if (!filePath) {
    res.writeHead(403, { "Content-Type": "text/plain" });
    res.end("Forbidden");
    return;
  }

  if (filePath.endsWith(path.sep)) {
    filePath = path.join(filePath, "index.html");
  }

  fs.stat(filePath, (err, stat) => {
    if (err || !stat.isFile()) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("Not Found");
      return;
    }

    const contentType = getContentType(filePath);
    res.writeHead(200, { "Content-Type": contentType });

    const stream = fs.createReadStream(filePath);
    stream.on("error", () => {
      res.writeHead(500, { "Content-Type": "text/plain" });
      res.end("Internal Server Error");
    });

    if (contentType.startsWith("text/html")) {
      stream.pipe(new InjectLiveReload(liveReloadScript)).pipe(res);
    } else {
      stream.pipe(res);
    }
  });
});

const wss = new WebSocket.Server({ noServer: true });

server.on("upgrade", (req, socket, head) => {
  const pathname = new URL(req.url, `http://${req.headers.host}`).pathname;
  if (pathname !== WS_PATH) {
    socket.destroy();
    return;
  }
  wss.handleUpgrade(req, socket, head, (ws) => {
    wss.emit("connection", ws, req);
  });
});

function broadcastReload() {
  for (const client of wss.clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send("reload");
    }
  }
}

fs.watch(ROOT, { recursive: true }, (event, filename) => {
  if (!filename) return;
  if (event === "change" || event === "rename") {
    broadcastReload();
  }
});

server.listen(PORT, () => {
  console.log(`Live Server running at http://localhost:${PORT}`);
  console.log(`Watching: ${ROOT}`);
});
