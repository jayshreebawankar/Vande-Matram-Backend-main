const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getDepartmentPieChartDetails = express.Router();

getDepartmentPieChartDetails.post('/get-department-pie-chart-details', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request (i.e. Token)
        const { departmentId, userType, level, postId, subDepartmentId } = request

        //extract data from request body
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        let statusWiseComplaintCount;

        //get data from db
        if (userType === "super user") {
            const users = request.users;
            statusWiseComplaintCount = await adminServices.getDepartmentPieChartCountForSuperUser(users, startDate, endDate);
        } else {
            statusWiseComplaintCount = await adminServices.getDepartmentPieChartCount(departmentId, level, postId, subDepartmentId, startDate, endDate);
        }
        let statusWiseCount = {
            resolved: "",
            closed: "",
            new: "",
            reassigned: "",
            reopen: ""
        };

        //set data according to requirement
        statusWiseComplaintCount?.forEach(element => {
            if (element._id === "resolved") {
                statusWiseCount.resolved = element.numberOfComplaint !== 0 ? element.numberOfComplaint : "";
            } else if (element._id === "closed") {
                statusWiseCount.closed = element.numberOfComplaint !== 0 ? element.numberOfComplaint : "";
            } else if (element._id === "new") {
                statusWiseCount.new = element.numberOfComplaint !== 0 ? element.numberOfComplaint : "";
            } else if (element._id === "reopen") {
                statusWiseCount.reopen = element.numberOfComplaint !== 0 ? element.numberOfComplaint : "";
            } else if (element._id === "reassigned") {
                statusWiseCount.reassigned = element.numberOfComplaint !== 0 ? element.numberOfComplaint : "";
            } else {

            }
        });


        //send response to client
        if (statusWiseCount) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Data fetch successfully",
                statusWiseCount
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

module.exports = getDepartmentPieChartDetails;