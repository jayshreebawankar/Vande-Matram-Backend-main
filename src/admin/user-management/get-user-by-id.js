const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getUserById = express.Router();
getUserById.post('/get-user-by-id', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const userId = request.body.userId;

        //Check validation
        const validationSchema = Joi.object({
            userId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check user exist or not
        const isUserExist = await adminServices.getUserById(userId);
        if (isUserExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Users details fetch successfully",
                usersDetails: isUserExist,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Users not available",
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

module.exports = getUserById;