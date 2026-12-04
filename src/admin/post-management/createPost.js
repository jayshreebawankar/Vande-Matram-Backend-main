const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const createPost = express.Router();

createPost.post('/create-post', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { postName, departmentName, departmentId, subDepartmentName, subDepartmentId, level } = request.body;

        //Check validation 
        const validationSchema = Joi.object({
            postName: Joi.string().required(),
            departmentName: Joi.string().required(),
            departmentId: Joi.string().required(),
            subDepartmentName: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            level: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check department exist or not
        const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
        if (!isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Department does not exist!",
            });
            return;
        }

        //Check subDepartment  exist or not
        const isSubDepartmentExist = await adminServices.getSubDepartmentById(subDepartmentId);
        if (!isSubDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Sub department not exist!",
            });
            return;
        }

        //Check post already exist or not
        const isPostExist = await adminServices.getPostByName(postName, departmentId, subDepartmentId, level);
        if (isPostExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Post already exist for selected subdepartment",
            });
            return;
        }

        const dataToSend = {
            postName,
            departmentName,
            departmentId,
            subDepartmentName,
            subDepartmentId,
            level,
            creationDate: new Date(),
        }

        //insert data into db and send response to client
        const result = await adminServices.createPost(dataToSend);
        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Post created successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to create post",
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

module.exports = createPost;