const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const uploadUserProfile = require("../../multer/upload-user-profile");
const bcrypt = require('bcryptjs');


//multer helper function
const runMiddleware = (req, res, fn) => {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error || result?.code) {
                return reject(result)
            }
            return resolve(result)
        });
    });
};

const updateUser = express.Router();

updateUser.post('/update-user', authenticateUserJWT, async (request, response) => {
    try {
        let isFileAttached = request?.query?.isFileAttached;
        const userData = JSON.parse(request.headers['userdata']);


        //extract data from request body
        const { userName, mobileNumber,
            email,
            userId, userType,
            departmentId, departmentName,
            subDepartmentName, subDepartmentId,
            postName, postId, level } = userData;

        //Check validation
        const customerValidationSchema = Joi.object({
            userName: Joi.string().required(),
            userId: Joi.string().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            email: Joi.string().email().required(),
            userType: Joi.string().required(),
        });

        //Check validation for departmentuser
        if (userType.toLowerCase() === 'department user') {
            const conditionalValidation = Joi.object({
                departmentId: Joi.string().required(),
                departmentName: Joi.string().required(),
                subDepartmentName: Joi.string().required(),
                subDepartmentId: Joi.string().required(),
                postName: Joi.string().required(),
                postId: Joi.string().required(),
                level: Joi.string().required(),
            });

            await conditionalValidation.validateAsync({
                departmentId, departmentName,
                subDepartmentName, subDepartmentId,
                postName, postId, level
            });
        }

        const validationResult = await customerValidationSchema.validateAsync({
            userName, mobileNumber: String(mobileNumber), userId,
            email, userType,
        });

        //Check user exist or not
        const isUserExist = await adminServices.getUserById(userId);
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User not exist",
            });
            return;
        };

        //if userType is department
        if (userType.toLowerCase() === 'department user') {
            //Check department already exist or not
            const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
            if (!isDepartmentExist) {
                response.status(200).json({
                    status: "FAILED",
                    message: "Department not exist,Please try again!",
                });
                return;
            };

            //Check subdepartment exist or not
            const isSubDepartmentExist = await adminServices.getSubDepartmentById(subDepartmentId);
            if (!isSubDepartmentExist) {
                response.status(200).json({
                    status: "FAILED",
                    message: "Sub-department not exist,Please try again!",
                });
                return;
            };

            //Check post exist or not
            const isPostExist = await adminServices.getPostById(postId);
            if (!isPostExist) {
                response.status(200).json({
                    status: "FAILED",
                    message: "Post not exist,Please try again!",
                });
                return;
            };
        };



        const dataToUpdate = {
            userName: userName,
            mobileNumber: Number(mobileNumber),
            email: email,
            userId: userId,
            profileUrl: isUserExist.profileUrl,
            userType: userType,
        };

        let filteredUrl = "";
        //upload attached file
        if (isFileAttached === 'true') {
            const imageResponse = await runMiddleware(request, response, uploadUserProfile.single("profile"));
            if (imageResponse) {
                response.status(200).json({
                    status: "FAILED",
                    message: imageResponse.code,
                });
                return;
            }
            let file = request.file;
            if (!!file) {
                const splitUrlArray = file?.destination.split("/");
                filteredUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + file?.filename;
            }
            dataToUpdate.profileUrl = filteredUrl;
        }

        if (userType.toLowerCase() === 'department user') {
            dataToUpdate.departmentId = departmentId;
            dataToUpdate.departmentName = departmentName;
            dataToUpdate.subDepartmentName = subDepartmentName;
            dataToUpdate.subDepartmentId = subDepartmentId;
            dataToUpdate.postName = postName;
            dataToUpdate.postId = postId;
            dataToUpdate.level = level;
        }


        //changing user type
        if (userType.toLowerCase() === 'customer care') {
            dataToUpdate.departmentId = "";
            dataToUpdate.departmentName = "";
            dataToUpdate.subDepartmentName = "";
            dataToUpdate.subDepartmentId = "";
            dataToUpdate.postName = "";
            dataToUpdate.postId = "";
            dataToUpdate.level = "";
        }

        //update userdetails
        const isUserUpdate = await adminServices.updateUser(userId, dataToUpdate);
        if (isUserUpdate && isUserUpdate.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "User updated successfully",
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
            message: error?.message || error?.code,
        });
        return;
    }
});

module.exports = updateUser;