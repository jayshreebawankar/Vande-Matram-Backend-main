const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchDepartmentComplaintByStatus = express.Router();

searchDepartmentComplaintByStatus.post('/search-department-complaint-by-status', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination


        //extract data from request body
        const complaintStatus = request.body.complaintStatus;
        const departmentId = request.body.departmentId;
        const startDate = request.body.startDate;


        const endDate = request.body.endDate;

        //Check validation
        const validationSchema = Joi.object().keys({
            complaintStatus: Joi.string().required(),
            departmentId: Joi.string().required()
        });

        const validationResult = await validationSchema.validateAsync({
            departmentId,
            complaintStatus
        });

        //get data from db
        const result = await adminServices.getDepartmentComplaintByStatusBySearch(complaintStatus, departmentId, startDate, endDate,searchString.replace(/[^\w ]/g, ''), page);
        //send response to client
        if (result.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Data fetch successfully",
                complaints: result.complaints,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to get data,Please try again",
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

module.exports = searchDepartmentComplaintByStatus;