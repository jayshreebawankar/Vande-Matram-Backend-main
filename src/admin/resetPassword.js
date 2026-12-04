const express = require('express');
const adminServices = require('../services/mongodb-services');
const Joi = require('joi');
const bcrypt = require('bcryptjs');

const resetPassword = express.Router();

resetPassword.post('/reset-password', async (request, response) => {
    try {
        //extract data from request body
        const userId = request.body.userId;
        const oldPassword = request.body.oldPassword;
        const newPassword = request.body.newPassword;
        const confirmPassword = request.body.confirmPassword;

        //check validation
        const userValidationSchema = Joi.object({
            userId: Joi.string().required(),
            oldPassword: Joi.string().required().min(8).max(20),
            newPassword: Joi.string().required().min(8).max(20),
            confirmPassword: Joi.string().required().min(8).max(20)
        });
        const validationResult = userValidationSchema.validateAsync(request.body);


        //check user exist or not
        const isUserExist = await adminServices.findUserById(userId);

        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Invalid user! ,please check userId ",
            });
            return;
        }

        //compare pasword with password in database
        const comparePasswords = await bcrypt.compareSync(oldPassword, isUserExist?.password);
        if (comparePasswords) {

            //match password 
            if (newPassword !== confirmPassword) {
                response.status(200).json({
                    status: "FAILED",
                    message: "Password mismatched ,Re-Enter your password"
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
                    message: "Password reset successfully,try to login"
                });
                return
            } else {
                response.status(200).json({
                    status: "FAILED",
                    message: "Failed to reset password ,Please try again!",
                });
                return;
            }
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Current password is not valid"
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
module.exports = resetPassword;