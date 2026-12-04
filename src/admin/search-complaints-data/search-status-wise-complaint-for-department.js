const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchStatusWiseComplaintForDepartment = express.Router();

searchStatusWiseComplaintForDepartment.post('/search-complaint-by-status-for-department', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request (i.e. Token)
        const { departmentId, subDepartmentId, postId, level, userType } = request;

        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination


        //extract data from request body
        const complaintStatus = request.body.complaintStatus;
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;
        let result = {};
        //get data from db
        if (userType === "super user") {
            const users = request.users
            result = await adminServices.searchStatusWiseComplaintForDepartmentForSuperUser(complaintStatus, users, startDate, endDate, searchString.replace(/[^\w ]/g, ''), page);
        } else {
            result = await adminServices.searchStatusWiseComplaintForDepartment(complaintStatus, departmentId,subDepartmentId, postId, level, startDate, endDate, searchString.replace(/[^\w ]/g, ''), page);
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

module.exports = searchStatusWiseComplaintForDepartment;