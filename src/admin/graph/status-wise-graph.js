const express = require('express');
const Joi = require('joi');
const adminServices = require('../../services/mongodb-services');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');

const statusWiseGraph = express.Router();

statusWiseGraph.post('/get-status-wise-graph', authenticateUserJWT, async (request, response) => {
    try {
        //Extract data from body
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //get data from db
        const result = await adminServices.getStatusWiseGraphData(startDate, endDate);

        const statusWiseCount = {
            resolved: "",
            closed: "",
            new: "",
            reassigned: "",
            reopen: ""
        };


        //set data according to requirement
        result?.forEach(element => {
            if (element._id === "resolved") {
                statusWiseCount.resolved = element.numberOfComplaint  ? element.numberOfComplaint : ""
            } else if (element._id === "closed") {
                statusWiseCount.closed = element.numberOfComplaint ? element.numberOfComplaint : ""
            } else if (element._id === "new") {
                statusWiseCount.new = element.numberOfComplaint ? element.numberOfComplaint : ""
            } else if (element._id === "reopen") {
                statusWiseCount.reopen = element.numberOfComplaint ? element.numberOfComplaint : ""
            } else if (element._id === "reassigned") {
                statusWiseCount.reassigned = element.numberOfComplaint ? element.numberOfComplaint : ""
            }
        });

        if (statusWiseCount) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Graph data  fetch Successfully",
                statusWiseCount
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
    }
});

module.exports = statusWiseGraph;