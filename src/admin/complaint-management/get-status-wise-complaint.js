const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getStatusWiseComplaint = express.Router();

getStatusWiseComplaint.post('/get-status-wise-complaint', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //extract data from request body
        const complaintStatus = request.body.complaintStatus ?? "all";
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //extract data from token
        const userType = request.userType;


        //Check validation
        const validationSchema = Joi.object({
            complaintStatus: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync({ complaintStatus });


        let result = [];
        //fetch complaint from db and send response to client
        if (userType.toLowerCase() === "department user") {
            const { departmentId, level, postId, subDepartmentId } = request;


            result = await adminServices.fetchComplaintByDepartmentStatus(complaintStatus, departmentId, level, postId, subDepartmentId, page, startDate, endDate);

        } else if (userType.toLowerCase() === "super user") {
            const users = request.users;
            result = await adminServices.fetchComplaintByDepartmentStatusForSuperUser(complaintStatus, users, page, startDate, endDate)
        } else {
            result = await adminServices.getStatusWiseComplaint(complaintStatus, startDate, endDate, page);
        }

        if (result?.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint fetch successfully for selected complaint status",
                complaints: result.complaints,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not available for selected complaint status",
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

module.exports = getStatusWiseComplaint;