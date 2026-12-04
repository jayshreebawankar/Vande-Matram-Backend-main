const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const Joi = require('joi');

const getDepartmentById = express.Router();

getDepartmentById.post('/get-department-by-id', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const departmentId = request.body.departmentId;

        //Check validation
       const departmentValidationSchema = Joi.object({
            departmentId: Joi.string().required(),
        });

        const validationResult = await departmentValidationSchema.validateAsync(request.body);

        //Check department exist or not
        const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
        if (isDepartmentExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Department details fetch successfully",
                departmentDetails: isDepartmentExist,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Department not available",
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

module.exports = getDepartmentById;