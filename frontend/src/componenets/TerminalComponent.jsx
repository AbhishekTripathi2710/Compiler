import React, { useEffect, useRef } from "react";
import { Terminal } from "xterm";
import { FitAddon } from "xterm-addon-fit";
import "xterm/css/xterm.css";

const TerminalComponent = ({ socket, className = "" }) => {
  const terminalContainer = useRef(null);
  const termRef = useRef(null);
  const fitAddonRef = useRef(null);

  useEffect(() => {
    if (termRef.current) return; 

    const term = new Terminal({
      cursorBlink: true,
      convertEol: true,
      fontSize: 14,
      theme: {
        background: "#1e1e1e",
        foreground: "#ffffff",
      },
    });

    const fitAddon = new FitAddon();
    term.loadAddon(fitAddon);
    term.open(terminalContainer.current);
    fitAddon.fit();
    term.writeln("Connected to Online Compiler\n");

    termRef.current = term;
    fitAddonRef.current = fitAddon;

    const handleResize = () => fitAddon.fit();
    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
      if (termRef.current === term) {
        term.dispose();
        termRef.current = null;
        fitAddonRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    if (!socket) return;
    const onMessage = (event) => {
      console.log(" WS message received:", event.data); 
      try {
        const msg = JSON.parse(event.data);
        if (msg.type === "output" && termRef.current) {
          termRef.current.write(msg.data);
          fitAddonRef.current?.fit();
        }
      } catch (err) {
        console.error("JSON parse error:", err);
      }
    };
    socket.addEventListener("message", onMessage);

    if (termRef.current) {
      termRef.current.onData((data) => {
        if (socket.readyState === WebSocket.OPEN) {
          socket.send(JSON.stringify({ type: "input", data }));
        }
        if (!termRef.current) return;
        if (data === "\r") {
          termRef.current.write("\r\n");
        } else if (data === "\x7F") {
          termRef.current.write("\b \b");
        } else {
          termRef.current.write(data);
        }
      });
    }

    return () => {
      try { socket.removeEventListener("message", onMessage); } catch {}
    };
  }, [socket]);

  return (
    <div
      ref={terminalContainer}
      className={`bg-[#1e1e1e] rounded-md overflow-hidden ${className}`}
    />
  );
};

export default TerminalComponent;
