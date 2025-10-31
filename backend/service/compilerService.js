const fs = require("fs");
const { spawn } = require("child_process");
const path = require("path");
const createTempFile = require("../utils/fileUtils");

const runCode = (req, res) => {
  const { language, code, input } = req.body;

  const folder = path.join(process.cwd(), "temp");
  if (!fs.existsSync(folder)) fs.mkdirSync(folder);

  let filePath, command, args;

  switch (language) {
    case "python":
      filePath = createTempFile(folder, "main.py", code);
      command = "python";
      args = [filePath];
      break;

    case "cpp":
      filePath = createTempFile(folder, "main.cpp", code);
      const outputFile = path.join(folder, "a.out");
      const compile = spawn("g++", [filePath, "-o", outputFile]);

      compile.on("close", (code) => {
        if (code !== 0) return res.json({ error: "Compilation failed" });

        const run = spawn(outputFile);
        handleChildProcess(run, input, res);
      });
      return;

    case "javascript":
      filePath = createTempFile(folder, "main.js", code);
      command = "node";
      args = [filePath];
      break;

    case "java":
      filePath = createTempFile(folder, "Main.java", code);
      const compileJava = spawn("javac", [filePath]);

      compileJava.on("close", (code) => {
        if (code !== 0) return res.json({ error: "Java compilation failed" });

        const runJava = spawn("java", ["-cp", folder, "Main"]);
        handleChildProcess(runJava, input, res);
      });
      return;

    default:
      return res.json({ error: "Unauthorized language" });
  }

  const child = spawn(command, args);
  handleChildProcess(child, input, res);
};

function handleChildProcess(child, input, res) {
  let output = "";
  let errorOutput = "";

  if (input) {
    child.stdin.write(input);
    child.stdin.end();
  }

  child.stdout.on("data", (data) => {
    output += data.toString();
  });

  child.stderr.on("data", (data) => {
    errorOutput += data.toString();
  });

  child.on("close", (code) => {
    if (errorOutput) return res.json({ error: errorOutput });
    res.json({ output });
  });
}

module.exports = runCode;