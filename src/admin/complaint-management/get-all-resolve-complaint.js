const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAllResolvedComplaint = express.Router();

getAllResolvedComplaint.get('/get-all-resolved-complaint', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //Check resolve complaint exist or not
        const result = await adminServices.getAllResolvedComplaint(page);

        if (result.complaints.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Resolved complaint fetch successfully",
                complaint: result.complaints,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Resolved complaint not available!",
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

module.exports = getAllResolvedComplaint;