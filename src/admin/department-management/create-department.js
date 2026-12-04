const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const createDepartment = express.Router();

createDepartment.post('/create-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { departmentName, location } = request.body;

        //Check validation 
        const departmentValidationSchema = Joi.object({
            departmentName: Joi.string().required(),
            location: Joi.string().required(),
        });
        const validationResult = await departmentValidationSchema.validateAsync(request.body);

        //Check department already exist or not
        const isDepartmentExist = await adminServices.searchDepartment(departmentName, location);

        if (isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Department already exist!",
            });
            return;
        }

        const dataToSend = {
            departmentName,
            location,
            creationDate: new Date(),
        }

        //insert data into db and send response to client
        const result = await adminServices.createDepartment(dataToSend);

        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Department created successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to create Department",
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
module.exports = createDepartment;