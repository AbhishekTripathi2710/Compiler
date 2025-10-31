const express = require("express");
const runCode = require("../service/compilerService")

const router = express.Router();

router.post("/",runCode);

module.exports = router;