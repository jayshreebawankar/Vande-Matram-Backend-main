const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getPostById = express.Router();
getPostById.post('/get-post-by-id', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const postId = request.body.postId;

        //Check validation
        const validationSchema = Joi.object({
            postId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check post exist or not
        const isPostExist = await adminServices.getPostById(postId);
        if (isPostExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Post details fetch successfully",
                post: isPostExist,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Post not available",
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

module.exports = getPostById;