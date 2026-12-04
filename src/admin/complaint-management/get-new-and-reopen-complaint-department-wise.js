const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAllNewAndReopenComplaint = express.Router();

getAllNewAndReopenComplaint.get('/get-all-new-and-reopen-complaint-departmentWise', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //extract data from the request (i.e. token)
        const departmentId = request.departmentId;
        const subDepartmentId = request.subDepartmentId;
        const postId = request.postId;
        const level = request.level;
        const userType = request.userType;

        let result = {};
        if (userType === "super user") {
            const users = request?.users;
            result = await adminServices.getSuperUserDepartmentComplaint(users);
        } else {
            result = await adminServices.getNewAndReopenComplaint(departmentId, subDepartmentId, postId, level, page);
        }

        if (result.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint fetch successfully",
                complaint: result.complaints,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not available",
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

module.exports = getAllNewAndReopenComplaint;