import  Editor  from "@monaco-editor/react";

const CodeEditor = ({ language, code, setCode, className = "", editorHeight = "100%" }) => {
    return (
        <div className={`editor-container ${className}`}>
            <Editor
                height={editorHeight}
                language={language}
                theme="vs-dark"
                value={code}
                onChange={(value) => setCode(value)}
            />
        </div>
    );
}

export default CodeEditor;