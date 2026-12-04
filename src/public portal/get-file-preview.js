const express = require("express");
const fs = require("fs");
const path = require("path");

const getFile = express.Router();


getFile.get("/get-file", async (request, response, next) => {
    try {
        const __dirname = path.resolve();
        //get file url from query
        const fileUrl = request.query.fileUrl;
        let splitUrl = fileUrl.split("/");
        const file = `${__dirname}/public/${fileUrl}`;
        // send the file to the client into readable stream and pipe it to the response
        const src = fs.createReadStream(file);
        const stats=fs.statSync(file)

        const extension = fileUrl.split('.').pop();

        response.writeHead(200, {

            'Content-Length': stats.size,
            'Content-Disposition': `attachment; filename=${fileUrl}`,
            'Content-Transfer-Encoding': 'Binary',
            'Content-Type':'image/jpg'
        });
        src.pipe(response);
        src.on('close', () => {
            response.end()
        });
        return;
    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message
        });
        return;
        
    };
});

module.exports = getFile;