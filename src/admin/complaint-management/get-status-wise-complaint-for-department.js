const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getStatusWiseComplaintForDepartment = express.Router();

getStatusWiseComplaintForDepartment.post('/get-complaint-by-status-for-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request (i.e. Token)
        const { departmentId, subDepartmentId, postId, level, userType } = request;

        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //extract data from request body
        const complaintStatus = request.body.complaintStatus;
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;
        let result = {};
        //get data from db
        if (userType === "super user") {
            const users = request.users;
            result = await adminServices.getStatusWiseComplaintForDepartmentForSuperUser(complaintStatus, users, startDate, endDate, page);
        } else {
            result = await adminServices.getStatusWiseComplaintForDepartment(complaintStatus, departmentId, subDepartmentId, postId, level, startDate, endDate, page);
        }
        //send response to client
        if (result?.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Data fetch successfully",
                totalPages: result.totalPages,
                complaints: result.complaints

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
        console.log("inside error",error);
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = getStatusWiseComplaintForDepartment;