const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchAllNewAndReopenComplaint = express.Router();

searchAllNewAndReopenComplaint.post('/search-all-new-and-reopen-complaint-departmentWise', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination


        //extract data from the request (i.e. token)
        const departmentId = request.departmentId;
        const subDepartmentId = request.subDepartmentId;
        const postId = request.postId;
        const level = request.level;
        const userType = request.userType;

        let result = {};
        if (userType === "super user") {
            const users = request?.users;
            result = await adminServices.getSuperUserNewAndReopenComplaintBySearch(users, searchString.replace(/[^\w ]/g, ''), page);
        } else {
            result = await adminServices.getNewAndReopenComplaintBySearch(departmentId, subDepartmentId, postId, level, searchString.replace(/[^\w ]/g, ''), page);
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

module.exports = searchAllNewAndReopenComplaint;