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

const createSuperUser = express.Router();

createSuperUser.post('/create-super-user', authenticateUserJWT, async (request, response) => {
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
        const { userName, mobileNumber, email, password, usersToAdd } = userData;

        //Check validation
        const validationSchema = Joi.object({
            userName: Joi.string().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            email: Joi.string().email().required(),
            password: Joi.string().required().min(8).max(20),
            usersToAdd: Joi.array().min(2).required()
        });


        const validationResult = await validationSchema.validateAsync({
            userName,
            mobileNumber: String(mobileNumber),
            email,
            password,
            usersToAdd
        });

        //check super user already exist with this mobile no 
        const isUserExist = await adminServices.getSuperUserByMobileNo(mobileNumber)
        if (isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User already exist with this mobile no, Please try update user",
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
            userType: "super user",
            users: userDetails,
            profileUrl: filteredUrl,
            creationDate: new Date(),
        };



        //insert data into db and send response to client
        const result = await adminServices.createUser(dataToSend);
        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Super User created successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to create super user",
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

module.exports = createSuperUser;