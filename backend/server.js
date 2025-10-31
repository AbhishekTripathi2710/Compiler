const app = require("./app");
const http = require("http");
const {initWebSocket} = require("./websocket/wsCompiler");

const PORT = 8080;

const server = http.createServer(app);

initWebSocket(server);

server.listen(PORT,()=>{
    console.log(`Server is running on port ${PORT}`)
})