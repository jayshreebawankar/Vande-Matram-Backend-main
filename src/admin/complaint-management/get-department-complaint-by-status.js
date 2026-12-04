const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getDepartmentComplaintByStatus = express.Router();

getDepartmentComplaintByStatus.post('/get-department-complaint-by-status', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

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
        const result = await adminServices.getDepartmentComplaintByStatus(complaintStatus, departmentId, startDate, endDate, page);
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
                message: "failed to get data,Please try again",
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

module.exports = getDepartmentComplaintByStatus;