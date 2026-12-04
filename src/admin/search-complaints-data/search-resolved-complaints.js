const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchResolvedComplaint = express.Router();

searchResolvedComplaint.post('/search-resolved-complaint', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination

        //Check resolve complaint exist or not
        const result = await adminServices.searchResolvedComplaint(searchString.replace(/[^\w ]/g, ''),page);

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

module.exports = searchResolvedComplaint;