const express = require('express');
const Joi = require('joi');
const adminServices = require('../services/mongodb-services');

const trackComplaint = express.Router();
trackComplaint.post('/track-complaint', async (request, response) => {
    try {
        //extract data from request body
        const mobileNumber = request.body.mobileNumber;

        //Check validation
        const validationSchema = Joi.object({
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        });

        const validationResult = await validationSchema.validateAsync({
            mobileNumber: String(mobileNumber),
        });
       

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintByMobileNo(mobileNumber);
        if (isComplaintExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint track successfully",
                complaint: isComplaintExist,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not available,Please check mobile number!",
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

module.exports = trackComplaint;