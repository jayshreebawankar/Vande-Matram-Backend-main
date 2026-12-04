const express = require("express");
const fs = require("fs");
const path = require("path");
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');



const getProfileImage = express.Router();


getProfileImage.get("/get-user-profile-image", authenticateUserJWT, async (request, response, next) => {
    try {
        const userId = request.userId;
        //Check user exist or not
        const isUserExist = await adminServices.getUserById(userId);
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User not found",
            });
            return;
        }

        //check Profile Uploaded or not
        if (!isUserExist.profileUrl) {
            response.status(200).json({
                status: "FAILED",
                message: "You didn't uploaded Image",
            });
            return;
        }


        const __dirname = path.resolve();
        const fileUrl = isUserExist.profileUrl;
        let splitUrl = fileUrl.split("/");
        const file = `${__dirname}/public/${fileUrl}`;
        // send the file to the client into readable stream and pipe it to the response
        const src = fs.createReadStream(file);
        const stats=fs.statSync(file);

        response.writeHead(200, {
            'Content-Length': stats.size,
            'Content-Disposition': `attachment; filename=${fileUrl}`,
            'Content-Transfer-Encoding': 'Binary',
            // 'Content-Type': 'image/jpg'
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
    }
});

module.exports = getProfileImage;