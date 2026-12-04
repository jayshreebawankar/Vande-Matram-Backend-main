const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const departmentWiseGraph = express.Router();

departmentWiseGraph.post('/get-department-wise-graph-data', authenticateUserJWT, async (request, response) => {
    try {
        //Extract data from  db
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //get data from db
        const result = await adminServices.getDepartmentWiseGraphData(startDate, endDate);

        let departments = []
        let newComplaint = [];
        let reopenComplaint = [];
        let resolveComplaint = [];
        let reassignedComplaint = [];
        let closedComplaint = [];
        //iterate through loop & calculated the status wise complaints;
        result.forEach(element => {
            const statusWiseCount = {
                resolved: 0,
                closed: 0,
                new: 0,
                reassigned: 0,
                reopen: 0
            };

            //set data according to requirement
            element?.complaints?.forEach(complaint => {
                if (complaint.departmentStatus === "resolved") {
                    statusWiseCount.resolved += 1
                } else if (complaint.departmentStatus === "closed") {
                    statusWiseCount.closed += 1
                } else if (complaint.departmentStatus === "new") {
                    statusWiseCount.new += 1
                } else if (complaint.departmentStatus === "reopen") {
                    statusWiseCount.reopen += 1
                } else if (complaint.departmentStatus === "reassigned") {
                    statusWiseCount.reassigned += 1
                }
            });

            //insert count object in each department object
            if (statusWiseCount.closed !== 0 || statusWiseCount.reassigned !== 0 || statusWiseCount.new !== 0 || statusWiseCount.resolved !== 0 || statusWiseCount.reopen !== 0) {
                departments.push({
                    departmentId: element._id,
                    departmentName: element.departmentName,
                });
                newComplaint.push(statusWiseCount.new || "");
                reopenComplaint.push(statusWiseCount.reopen || "");
                resolveComplaint.push(statusWiseCount.resolved || "");
                reassignedComplaint.push(statusWiseCount.reassigned || "");
                closedComplaint.push(statusWiseCount.closed || "");
            }

        });
        const graphData = {
            departments,
            newComplaintsCountArray: newComplaint,
            reopenComplaintsCountArray: reopenComplaint,
            resolveComplaintsCountArray: resolveComplaint,
            inprogressComplaintsCountArray: reassignedComplaint,
            closedComplaintsCountArray: closedComplaint,
        }
        if (graphData) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Graph data  fetch Successfully",
                graphData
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

module.exports = departmentWiseGraph;