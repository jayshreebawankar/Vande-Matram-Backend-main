const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getEscalatedComplaintByDepartment = express.Router();

getEscalatedComplaintByDepartment.post('/get-escalated-complaint', authenticateUserJWT, async (request, response) => {
    try {

        const departmentId = request.body.departmentId
        const page = request.body.page || 1
        //get data from db
        const result = await adminServices.getEscalatedComplaints(departmentId, page);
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

module.exports = getEscalatedComplaintByDepartment;