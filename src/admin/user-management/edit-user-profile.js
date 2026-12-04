const express = require('express');
const { string } = require('joi');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const editUser = express.Router();


editUser.post('/edit-user-profile', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const userId = request.body.userId;
        const userName = request.body.userName;
        const mobileNumber = request.body.mobileNumber;
        const email = request.body.email;

        //Check validation
        const validationSchema = Joi.object({
            userId: Joi.string().required(),
            userName: Joi.string().required(),
            email: Joi.string().email().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        });
        const validationResult = await validationSchema.validateAsync({ userId, userName, email, mobileNumber: String(mobileNumber) });

        //Check user exist or not
        const isUserExist = await adminServices.getUserById(userId);
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User not found, Please check userId!",
            });
            return;
        }

        const dataToUpdate = {
            userName,
            mobileNumber,
            email,
        }

        //update user details in db & send response to the client request
        const isUserUpdated = await adminServices.updateUser(userId, dataToUpdate);
        if (isUserUpdated && isUserUpdated.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "User Details updated Successfully",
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

module.exports = editUser;