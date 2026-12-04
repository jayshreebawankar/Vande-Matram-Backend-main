const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAllSubDepartment = express.Router();
getAllSubDepartment.get('/get-all-subdepartment', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //get all sub department from db
        const result = await adminServices.getAllSubDepartment(page)

        if (result?.subDepartments.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Sub-department fetch successfully",
                subdepartment: result.subDepartments,
                totalPages: result.totalPages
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
            message: error.message,
        });
        return;
    }
});

module.exports = getAllSubDepartment;