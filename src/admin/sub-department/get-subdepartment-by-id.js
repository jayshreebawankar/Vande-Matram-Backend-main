const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getSubDepartmentById = express.Router();
getSubDepartmentById.post('/get-sub-department-by-id', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const subDepartmentId = request.body.subDepartmentId;

        //Check validation
        const validationSchema = Joi.object({
            subDepartmentId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check subdepartment exist or not
        const isSubDepartmentExist = await adminServices.getSubDepartmentById(subDepartmentId);
        if (isSubDepartmentExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Sub-department details fetch successfully",
                subDepartmentDetails: isSubDepartmentExist,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Sub-department not available",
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

module.exports = getSubDepartmentById;