const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchSubDepartment = express.Router();

searchSubDepartment.post('/search-subDepartment', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination

        //get all sub department from db
        const result = await adminServices.getSubDepartmentBySearch(searchString.replace(/[^\w ]/g, ''), page)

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

module.exports = searchSubDepartment;