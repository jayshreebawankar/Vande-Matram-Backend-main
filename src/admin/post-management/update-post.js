const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const updatePost = express.Router();
updatePost.post('/update-post', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { postName, postId, departmentName, departmentId, subDepartmentName, subDepartmentId, level } = request.body;

        //Check validation
        const validationSchema = Joi.object({
            postName: Joi.string().required(),
            postId: Joi.string().required(),
            departmentName: Joi.string().required(),
            departmentId: Joi.string().required(),
            subDepartmentName: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            level: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check post exist or not
        const isPostExist = await adminServices.getPostById(postId);
        if (!isPostExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Post not exist",
            });
            return;
        };

        const dataToUpdate = {
            postName: postName,
            departmentName: departmentName,
            departmentId: departmentId,
            subDepartmentName: subDepartmentName,
            subDepartmentId: subDepartmentId,
            level: level,
        };

        //Update post details
        const isPostUpdate = await adminServices.updatePost(postId, dataToUpdate)
        if (isPostUpdate && isPostUpdate.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Post updated successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to updated post",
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

module.exports = updatePost;