const express = require('express');
const Joi = require('joi');
const adminServices = require('../../services/mongodb-services');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');


const updateSubDepartment = express.Router();
updateSubDepartment.post('/update-sub-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { subDepartmentName, location, departmentName, subDepartmentId ,departmentId} = request.body;

        //Check validation
        const validationSchema = Joi.object({
            subDepartmentName: Joi.string().required(),
            location: Joi.string().required(),
            departmentName: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            departmentId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check sub-department exist or not
        const isSubDepartmentExist = await adminServices.getSubDepartmentById(subDepartmentId);
        if (!isSubDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Sub-department not exist",
            });
            return;
        }

        const dataToUpdate = {
            subDepartmentName: subDepartmentName,
            location: location,
            departmentName: departmentName,
            departmentId:departmentId,
        }

        //update sub-department details
        const isSubDepartmentUpdate = await adminServices.updateSubDepartment(subDepartmentId, dataToUpdate);
        if (isSubDepartmentUpdate && isSubDepartmentUpdate.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Sub-department updated successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to update sub-department"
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

module.exports = updateSubDepartment;