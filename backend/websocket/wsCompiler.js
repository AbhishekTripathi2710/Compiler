const { WebSocketServer } = require("ws");
const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

const TEMP_DIR = path.join(process.cwd(), "temp");
if (!fs.existsSync(TEMP_DIR)) fs.mkdirSync(TEMP_DIR);

function initWebSocket(server) {
  const wss = new WebSocketServer({ noServer: true }); 

  server.on("upgrade", (req, socket, head) => {
    if (req.url === "/ws" || req.url === "/") {
      wss.handleUpgrade(req, socket, head, (ws) => {
        wss.emit("connection", ws, req);
      });
    } else {
      socket.destroy();
    }
  });

  wss.on("connection", (ws) => {
    console.log("Client connected via WebSocket");

    ws.isAlive = true;
    ws.on("pong", () => {
      ws.isAlive = true;
    });

    let child = null;

    ws.on("message", (message) => {
      const data = JSON.parse(message.toString());

      if (data.type === "run") {
        const { language, code } = data;
        let fileName, command, args;

        switch (language) {
          case "javascript":
            fileName = "main.js";
            fs.writeFileSync(path.join(TEMP_DIR, fileName), code);
            command = "node";
            args = [path.join(TEMP_DIR, fileName)];
            break;

          case "python":
            fileName = "main.py";
            fs.writeFileSync(path.join(TEMP_DIR, fileName), code);
            command = "python";
            args = [path.join(TEMP_DIR, fileName)];
            break;

          case "cpp":
            fileName = "main.cpp";
            fs.writeFileSync(path.join(TEMP_DIR, fileName), code);
            const exe = path.join(TEMP_DIR, "a.out");
            const compile = spawn("g++", [path.join(TEMP_DIR, fileName), "-o", exe]);
            compile.on("close", (exitCode) => {
              if (exitCode !== 0) {
                ws.send(JSON.stringify({ type: "output", data: " Compilation failed\n" }));
                return;
              }
              child = spawn(exe);
              attachProcess(child, ws);
            });
            return;

          case "java":
            fileName = "Main.java";
            fs.writeFileSync(path.join(TEMP_DIR, fileName), code);
            const compileJava = spawn("javac", [path.join(TEMP_DIR, fileName)]);
            compileJava.on("close", (exitCode) => {
              if (exitCode !== 0) {
                ws.send(JSON.stringify({ type: "output", data: " Java compilation failed\n" }));
                return;
              }
              child = spawn("java", ["-cp", TEMP_DIR, "Main"]);
              attachProcess(child, ws);
            });
            return;

          default:
            ws.send(JSON.stringify({ type: "output", data: "Unsupported language\n" }));
            return;
        }

        child = spawn(command, args);
        attachProcess(child, ws);
      }

      if (data.type === "input" && child) {
        let input = data.data;
        if (input === "\r") input = "\n";
        child.stdin.write(input);
      }
    });

    ws.on("close", () => {
      if (child) child.kill();
      console.log("WebSocket disconnected");
    });

    ws.on("error", (err) => {
      console.error("WebSocket error:", err.message);
    });
  });

  const interval = setInterval(() => {
    wss.clients.forEach((client) => {
      if (client.isAlive === false) return client.terminate();
      client.isAlive = false;
      client.ping();
    });
  }, 30000);

  wss.on("close", () => {
    clearInterval(interval);
  });
}

function attachProcess(child, ws) {
  child.stdout.on("data", (data) => {
    ws.send(JSON.stringify({ type: "output", data: data.toString() }));
  });

  child.stderr.on("data", (data) => {
    ws.send(JSON.stringify({ type: "output", data: data.toString() }));
  });

  child.on("close", () => {
    ws.send(JSON.stringify({ type: "output", data: "\n\n[Process exited]\n" }));
  });
}

module.exports = { initWebSocket };
