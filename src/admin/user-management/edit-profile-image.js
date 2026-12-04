const express = require('express');
const { string } = require('joi');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const uploadUserProfile = require("../../multer/upload-user-profile");
const { Binary } = require('mongodb');


const editProfileImage = express.Router();


//multer helper function
//multer helper function
const runMiddleware = (req, res, fn) => {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                return reject(result);
            }
            return resolve(result);
        });
    });
};



editProfileImage.post('/edit-profile-image', authenticateUserJWT, async (request, response) => {
    try {
        //extract data 
        const userId = request.userId;


        //Check validation
        const validationSchema = Joi.object({
            userId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync({ userId });

        //Check user exist or not
        const isUserExist = await adminServices.getUserById(userId);
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User not found, Please check userId!",
            });
            return;
        }

        //upload image
        const imageResponse = await runMiddleware(request, response, uploadUserProfile.single("profile"));
        if (imageResponse) {
            response.status(200).json({
                status: "FAILED",
                message: imageResponse.code,
            });
            return;
        }

        //getFile path
        let file = request.file;
        let profileUrl = "";
        if (!!file) {
            const splitUrlArray = file?.destination.split("/");
            profileUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + file?.filename;
        };


        const dataToUpdate = {
            profileUrl: profileUrl || isUserExist.profileUrl
        }
        //update user details in db & send response to the client request
        const isUserUpdated = await adminServices.updateUser(userId, dataToUpdate);
        if (isUserUpdated && isUserUpdated.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "User profile updated Successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to update user"
            });
            return;
        }
    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    }
});

module.exports = editProfileImage;