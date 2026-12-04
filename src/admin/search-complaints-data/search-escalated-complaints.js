const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getEscalatedComplaintByDepartmentBySearch = express.Router();

getEscalatedComplaintByDepartmentBySearch.post('/get-escalated-complaint-by-search', authenticateUserJWT, async (request, response) => {
    try {

        const departmentId = request.body.departmentId
        const searchString = request.body.searchString
        const page = request.body.page || 1
        //get data from db
        const result = await adminServices.getEscalatedComplaintsBySearch(departmentId, searchString.replace(/[^\w ]/g, ''), page);
        if (result.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "data  fetch Successfully",
                complaints: result.complaints,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Data not available",
            });
            return;
        };

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = getEscalatedComplaintByDepartmentBySearch;