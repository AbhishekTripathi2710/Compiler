const express = require("express");
const app = express();
const cors = require("cors");
const compilerRoutes = require("./routes/compilerRoute")

app.use(cors());
app.use(express.json());

app.use("/run",compilerRoutes);


module.exports = app;