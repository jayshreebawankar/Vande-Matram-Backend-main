const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const generateUniqueId = require("generate-unique-id");
const bcrypt = require('bcryptjs');
const uploadUserProfile = require("../../multer/upload-user-profile");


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

const updateSuperUser = express.Router();

updateSuperUser.post('/update-super-user', authenticateUserJWT, async (request, response) => {
    try {
        const isFileAttached = request.query.isFileAttached;
        let userData;
        if (isFileAttached === "true") {
            //upload user profile image
            const imageResponse = await runMiddleware(request, response, uploadUserProfile.single("profile"));
            if (imageResponse) {
                response.status(200).json({
                    status: "FAILED",
                    message: imageResponse.code,
                });
                return;
            }
            userData = JSON.parse(request.body.userData);
        } else {
            userData = request.body;
        }


        //extract data from request body
        const { userId, userName, mobileNumber, email, usersToAdd } = userData;

        //Check validation
        const validationSchema = Joi.object({
            userName: Joi.string().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            email: Joi.string().email().required(),
            userId: Joi.string().required(),
            usersToAdd: Joi.array().min(2).required()
        });


        const validationResult = await validationSchema.validateAsync({
            userName,
            mobileNumber: String(mobileNumber),
            email,
            userId,
            usersToAdd
        });

        //check super user  exist or not
        const isSuperUserExist = await adminServices.getUserById(userId)
        if (!isSuperUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User is not exist",
            });
            return;
        }



        let userDetails = []
        //check users exists or not
        for (let i = 0; i < usersToAdd.length; i++) {
            const user = usersToAdd[i];
            const isUserExist = await adminServices.getUserById(user);
            if (!isUserExist) {
                response.status(200).json({
                    status: "FAILED",
                    message: `User not found for userId - ${user} `,
                });
                return;
            } else {
                userDetails.push({
                    userId: isUserExist.userId,
                    departmentId: isUserExist.departmentId,
                    departmentName: isUserExist.departmentName,
                    subDepartmentId: isUserExist.subDepartmentId,
                    subDepartmentName: isUserExist.subDepartmentName,
                    postName: isUserExist.postName,
                    postId: isUserExist.postId,
                    level: isUserExist.level
                });
            }
        }



        //getFile path
        let file = request.file;
        let filteredUrl = isSuperUserExist.profileUrl;
        if (!!file) {
            const splitUrlArray = file?.destination.split("/");
            filteredUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + file?.filename;
        };


        const dataToUpdate = {
            userName,
            mobileNumber: Number(mobileNumber),
            email,
            users: userDetails,
            profileUrl: filteredUrl,
        };



        //update data into db and send response to client
        const result = await adminServices.updateUser(userId, dataToUpdate);
        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "User updated successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to update super user",
            });
            return;
        };

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error?.message || error?.code,
        });
        return;
    };
});

module.exports = updateSuperUser;