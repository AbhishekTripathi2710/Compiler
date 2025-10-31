const fs = require("fs");
const {exec} = require("child_process");
const path = require("path");
const createTempFile = require("../utils/fileUtils");

const runCode = (req,res) => {
    const {language, code} = req.body;

    const folder = path.join(process.cwd(),"temp");
    if(!fs.existsSync(folder)) fs.mkdirSync(folder);

    let filePath, command;

    switch (language){
        case "python":
            filePath = createTempFile(folder,"main.py",code);
            command = `python ${filePath}`;
            break;
        
        case "cpp":
            filePath = createTempFile(folder,"main.cpp",code);
            command = `g++ ${filePath} -o ${folder}/a.out && ${folder}/a.out`;
            break;
        
        case "javascript":
            filePath = createTempFile(folder,"main.js",code);
            command = `node ${filePath}`;
            break;

        case "java":
            filePath = createTempFile(folder,"Main.java",code);
            command =  `javac ${filePath} && java -cp ${folder} Main`;
            break;
        
        default:
            return res.json({error: "Unauthorized language"});
    }

    exec(command, {timeout: 5000}, (error,stdout,stderr) => {
        if(error) return res.json({error: stderr});
        res.json({output: stdout});
    });
};

module.exports = runCode;