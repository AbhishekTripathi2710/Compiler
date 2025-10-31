const fs = require("fs");
const path = require("path");

const createTempFile = (folder,filename,code) => {
    const filePath = path.join(folder,filename);
    fs.writeFileSync(filePath,code);
    return filePath;
}

module.exports = createTempFile;