const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getUsersByDepartmentAndSubDepartment = express.Router();

getUsersByDepartmentAndSubDepartment.post('/get-user-by-department-and-subDepartment', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const departmentId = request.body.departmentId;
        const subDepartmentId = request.body.subDepartmentId;
        const postId = request.body.postId;

        //Check validation
        const validationSchema = Joi.object({
            departmentId: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            postId: Joi.string().required(),
        });

        const validationResult = await validationSchema.validateAsync({
            departmentId,
            subDepartmentId,
            postId
        });

        
        //check department exist or not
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

        //get user from db & send response to the client
        const users = await adminServices.getUserByDepartmentAndSubDepartment(departmentId, subDepartmentId, postId);
        if (users.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Users details fetch successfully",
                users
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

module.exports = getUsersByDepartmentAndSubDepartment;