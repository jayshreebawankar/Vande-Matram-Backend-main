const express = require('express');
const Joi = require('joi');
const bcrypt = require('bcryptjs');
const adminServices = require('../services/mongodb-services');


const forgetPassword = express.Router();
forgetPassword.post('/forget-password', async (request, response) => {
    try {
        //extract data from request body
        const userId = request.body.userId;
        const mobileNumber = request.body.mobileNumber;
        const newPassword = request.body.newPassword;

        //Check validation 
        const userValidationSchema = Joi.object({
            userId: Joi.string().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            newPassword: Joi.string().required().min(8).max(20),
        });
        const validationResult = userValidationSchema.validateAsync({ userId, newPassword, mobileNumber: String(mobileNumber) });

        //check user and mobile exist or not
        const isUserAndMobileNoExist = await adminServices.findUserByIdAndMobileNumber(userId, Number(mobileNumber));
        if (!isUserAndMobileNoExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Invalid user! ,please check userId or mobileNumber",
            });
            return;
        };

        //hash new password
        const hashPassword = await bcrypt.hashSync(newPassword, 14);

        //update password field 
        const dataToUpdate = {
            password: hashPassword,
        };

        const updatePassword = await adminServices.updatePassword(userId, dataToUpdate);
        if (updatePassword) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Password forget successfully,Please login"
            });
            return
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to reset password ,Please try again!",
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

module.exports = forgetPassword;