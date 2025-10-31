import { useState } from 'react'
import './App.css'
import CodeEditor from './componenets/CodeEditor';
import { useRef } from 'react';
import { useEffect } from 'react';
import TerminalComponent from './componenets/TerminalComponent';

function App() {
  const [language, setLanguage] = useState("javascript");
  const [code, setCode] = useState("// Write your code here")
  const socketRef = useRef(null);
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    const ws = new WebSocket("wss://onlinecompiler-r0nf.onrender.com/ws");
    socketRef.current = ws;
    setSocket(ws);

    ws.onopen = () => console.log("Websocket connected");
    ws.onclose = () => console.log("Websocket closed");

    return () => {
      try { ws.close(); } catch {}
      if (socketRef.current === ws) socketRef.current = null;
      setSocket(null);
    };
  }, []);

  const handleRun = () => {
    if (socketRef.current && socketRef.current.readyState === WebSocket.OPEN) {
      socketRef.current.send(
        JSON.stringify({
          type: "run",
          language,
          code,
        })
      );
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800">
        <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between gap-4">
          <h1 className="text-lg font-semibold tracking-tight">Online Compiler</h1>
          <div className="flex items-center gap-3">
            <select
              className="bg-slate-900 border border-slate-800 rounded-md px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
            >
              <option value="javascript">JavaScript</option>
              <option value="python">Python</option>
              <option value="cpp">C++</option>
              <option value="java">Java</option>
            </select>
            <button
              onClick={handleRun}
              className="inline-flex items-center gap-2 rounded-md bg-indigo-600 hover:bg-indigo-500 active:bg-indigo-600 px-4 py-2 text-sm font-medium shadow-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              Run Code
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl px-4 py-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 h-[calc(100vh-96px)]">
          <section className="flex flex-col rounded-lg border border-slate-800 overflow-hidden bg-slate-900">
            <div className="px-3 py-2 text-xs uppercase tracking-wide text-slate-400 border-b border-slate-800">Editor</div>
            <div className="flex-1 min-h-0">
              <CodeEditor
                language={language}
                code={code}
                setCode={setCode}
                className="h-full"
                editorHeight="100%"
              />
            </div>
          </section>

          <section className="flex flex-col rounded-lg border border-slate-800 overflow-hidden bg-slate-900">
            <div className="px-3 py-2 text-xs uppercase tracking-wide text-slate-400 border-b border-slate-800">Terminal</div>
            <div className="flex-1 min-h-0 p-3">
              <TerminalComponent socket={socket} className="h-full" />
            </div>
          </section>
        </div>
      </main>
    </div>
  );
}

export default App
