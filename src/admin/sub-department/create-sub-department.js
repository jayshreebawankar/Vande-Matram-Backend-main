const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const createSubdepartment = express.Router();

createSubdepartment.post('/create-sub-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const { subDepartmentName, location, departmentName, departmentId } = request.body;

        //Check validation
       const validationSchema = Joi.object({
            subDepartmentName: Joi.string().required(),
            location: Joi.string().required(),
            departmentName: Joi.string().required(),
            departmentId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //Check department already exist or not
        const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
        if (!isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Department not exist,Please try again!",
            });
            return;
        }


        //Check subDepartment already exist or not
        const isSubDepartmentExist = await adminServices.searchSubDepartment(subDepartmentName,departmentId, location);

        if (isSubDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Subdepartment already exist ,Create new subdepartment",
            });
            return;
        }


        const dataToSend = {
            subDepartmentName,
            location,
            departmentName,
            departmentId,
            creationDate: new Date(),
        };

        //insert data into db and send response to client
        const result = await adminServices.createSubDepartment(dataToSend);

        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Sub-department created successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to create sub-department",
            });
            return;
        }
    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = createSubdepartment;