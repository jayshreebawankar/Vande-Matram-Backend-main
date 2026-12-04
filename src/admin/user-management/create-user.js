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

const createUser = express.Router();

createUser.post('/create-user', authenticateUserJWT, async (request, response) => {
    try {

        //upload user profile image
        const imageResponse = await runMiddleware(request, response, uploadUserProfile.single("profile"));
        if (imageResponse) {
            response.status(200).json({
                status: "FAILED",
                message: imageResponse.code,
            });
            return;
        }

        const userData = JSON.parse(request.body.userData);

        //extract data from request body
        const { userName, mobileNumber,
            email, password,
            userType,
            departmentId, departmentName,
            subDepartmentName, subDepartmentId,
            postName, postId, level } = userData;

        //Check validation
        const customervalidationSchema = Joi.object({
            userName: Joi.string().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            email: Joi.string().email().required(),
            password: Joi.string().required().min(8).max(20),
            userType: Joi.string().required(),
        });

        //Check validation for departmentuser
        if (userType.toLowerCase() === 'department user') {
            const conditionalvalidation = Joi.object({
                departmentId: Joi.string().required(),
                departmentName: Joi.string().required(),
                subDepartmentName: Joi.string().required(),
                subDepartmentId: Joi.string().required(),
                postName: Joi.string().required(),
                postId: Joi.string().required(),
                level: Joi.string().required(),
            });

            await conditionalvalidation.validateAsync({
                departmentId, departmentName,
                subDepartmentName, subDepartmentId,
                postName, postId, level
            });
        };
        const validationResult = await customervalidationSchema.validateAsync({
            userName, mobileNumber: String(mobileNumber),
            email, password,
            userType,
        });

        //Check user already exist or not
        const isUserExist = await adminServices.searchUserByMobileNo(Number(mobileNumber), departmentId, subDepartmentId, level,postId);
        if (isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User already exist, Please try again with new Mobile no."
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

        let userId;
        //get all users for userId
        const users = await adminServices.getAllUsers();
        //generate user id
        if (users.length > 0) {
            const lastUserUserId = (Number(users[0].userId.substring(3)) + 1)
            userId = `VMC${lastUserUserId}`
        } else {
            userId = "VMC1001"
        }

        //match password 
        // if (password !== confirmPassword) {
        //     response.status(200).json({
        //         status: "FAILED",
        //         message: "Password mismatched ,Reenter your password"
        //     });
        //     return;
        // };

        //hash password
        const hashPassword = await bcrypt.hashSync(password, 14);

        //getFile path
        let file = request.file;
        let filteredUrl = "";
        if (!!file) {
            const splitUrlArray = file?.destination.split("/");
            filteredUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + file?.filename;
        };


        const dataToSend = {
            userId,
            userName,
            mobileNumber: Number(mobileNumber),
            email,
            password: hashPassword,
            userType,
            profileUrl: filteredUrl,
            creationDate: new Date(),
        };

        if (userType.toLowerCase() === 'department user') {
            dataToSend.departmentId = departmentId;
            dataToSend.departmentName = departmentName;
            dataToSend.subDepartmentName = subDepartmentName;
            dataToSend.subDepartmentId = subDepartmentId;
            dataToSend.postName = postName;
            dataToSend.postId = postId;
            dataToSend.level = level;
        };

        //insert data into db and send response to client
        const result = await adminServices.createUser(dataToSend);
        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "User created successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to create user",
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

module.exports = createUser;