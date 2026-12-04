const express = require('express');
const adminServices = require('../services/mongodb-services');

const websiteVisitorCounter = express.Router();

websiteVisitorCounter.post('/website-visitor', async (request, response) => {
    try {

        //check counter exist or not 
        const isCounterExist = await adminServices.getWebsiteVisitor();
        if (isCounterExist.length > 0) {
            const counter = (isCounterExist[0].counter) + 1
            const updateCounter = await adminServices.updateWebsiteVisitor(isCounterExist[0]._id, counter);
            if (updateCounter.acknowledged) {
                response.status(200).json({
                    status: "SUCCESS",
                    message: "Visitor Counter updated successfully",
                });
                return;
            } else {
                response.status(200).json({
                    status: "FAILED",
                    message: "Failed to updated  visitor counter successfully",
                });
                return;
            }
        } else {
            const counter = 1;
            const createCounter = await adminServices.createWebsiteVisitor(counter);
            if (createCounter.acknowledged) {
                response.status(200).json({
                    status: "SUCCESS",
                    message: "Visitor Counter updated successfully",
                });
                return;
            } else {
                response.status(200).json({
                    status: "FAILED",
                    message: "Failed to updated  visitor counter successfully",
                });
                return;
            }
        }



    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    }
});

module.exports = websiteVisitorCounter;