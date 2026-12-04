const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getSubdepartmentwisePost = express.Router();
getSubdepartmentwisePost.post('/get-subdepartment-wise-post', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const subDepartmentId = request.body.subDepartmentId;

        //Check validation
        const validationSchema = Joi.object({
            subDepartmentId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //fetch post from db and send response to client
        const result = await adminServices.getSubdepartmentByPost(subDepartmentId);
        if (result?.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Post fetch successfully for selected sub-department",
                post: result,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Post not available for selected sub-department",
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

module.exports = getSubdepartmentwisePost;