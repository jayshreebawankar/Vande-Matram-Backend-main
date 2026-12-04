const express = require('express');
const Joi = require('joi')
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getDepartmentwiseSubDepartment = express.Router();
getDepartmentwiseSubDepartment.post('/get-department-wise-subdepartment', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const departmentId = request.body.departmentId;

        //Check validation
        const validationSchema = Joi.object({
            departmentId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //fetch subdepartment from db and send response to client
        const result = await adminServices.getDepartmentBySubdepartment(departmentId);
        if(result?.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Sub-department fetch successfully for selected department",
                subdepartment: result,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Sub-department not available for selected department",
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

module.exports = getDepartmentwiseSubDepartment;