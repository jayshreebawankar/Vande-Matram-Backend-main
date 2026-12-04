const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchComplaintByAging = express.Router();

searchComplaintByAging.post('/search-complaint-by-aging', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const complaintStatus = request.body.complaintStatus.toLowerCase();
        const byFilter = request.body.byFilter ?? "creationDate";
        const dataBetween = request.body.dataBetween;

        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination


        //Check validation
        const validationSchema = Joi.object().keys({
            complaintStatus: Joi.string().required(),
            byFilter: Joi.string().required()
        });

        const validationResult = await validationSchema.validateAsync({
            byFilter,
            complaintStatus
        });
        const currentDate = new Date();
        let startDate = new Date();
        let endDate = ""
        if (dataBetween === "0 - 20 Days") {
            //get data from 0 to 20 days
            let oldDate = currentDate - 1000 * 60 * 60 * 24 * 20;
            endDate = new Date(oldDate);
        } else if (dataBetween === "21 - 40 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 21;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 40;
            endDate = new Date(beforeDate);
        } else if (dataBetween === "41 - 60 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 41;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 60;
            endDate = new Date(beforeDate);
        } else if (dataBetween === "61 - 80 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 61;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 80;
            endDate = new Date(beforeDate);
        } else {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 81;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 100;
            endDate = new Date(beforeDate);
        }

        //get data from db
        const result = await adminServices.getComplaintByAgingBySearch(complaintStatus, startDate, endDate, byFilter,searchString.replace(/[^\w ]/g, ''), page);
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
                message: "Failed to get data,Please try again",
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

module.exports = searchComplaintByAging;