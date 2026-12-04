const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const updateDepartment = express.Router();

updateDepartment.post('/update-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { departmentId, departmentName, location } = request.body;

        //Check validation
        const departmentValidationSchema = Joi.object({
            departmentId: Joi.string().required(),
            departmentName: Joi.string().required(),
            location: Joi.string().required(),
        });
        const validationResult = await departmentValidationSchema.validateAsync(request.body);

        //Check department exist or not
        const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
        if (!isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Department not available",
            });
            return;
        }

        const dataToUpdate = {
            departmentName: departmentName,
            location: location,
        }

        //update the department details 
        const isDepartmentUpdate = await adminServices.updateDepartment(departmentId, dataToUpdate);
        
        if (isDepartmentUpdate && isDepartmentUpdate.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Department updated successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to update department",
            });
            return;
        }
    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message
        });
        return;
    }
});

module.exports = updateDepartment;