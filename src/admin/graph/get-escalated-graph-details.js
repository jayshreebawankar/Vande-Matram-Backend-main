const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getEscalatedGraphDetails = express.Router();

getEscalatedGraphDetails.get('/get-escalated-complaint-graph', authenticateUserJWT, async (request, response) => {
    try {
        //get data from db
        const result = await adminServices.getDepartmentWiseEscalatedComplaint();

        let departments = [];
        let counts = [];
        if (result.length > 0) {
            result?.forEach(element => {
                let count = 0
                element?.complaints?.forEach((complaintDetails) => {
                    if (complaintDetails.isComplaintEscalated === true) {
                        count += 1;
                    }
                })
                const departmentDetails = {
                    departmentId: element._id,
                    departmentName: element.departmentName
                }
                departments.push(departmentDetails);
                counts.push(count)

            });

        }

        const graphData = {
            departments,
            counts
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

module.exports = getEscalatedGraphDetails;