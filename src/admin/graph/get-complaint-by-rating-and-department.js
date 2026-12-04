const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getDepartmentComplaintByRating = express.Router();

getDepartmentComplaintByRating.post('/get-department-complaint-by-rating', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const rating = request.body.rating;
        const departmentId = request.body.departmentId;
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //Check validation
        const validationSchema = Joi.object().keys({
            rating: Joi.string().required(),
            departmentId: Joi.string().required()
        });

        const validationResult = await validationSchema.validateAsync({
            departmentId,
            rating: String(rating)
        });

        //get data from db
        const result = await adminServices.getDepartmentComplaintByRating(rating, departmentId, startDate, endDate, page);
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
                message: "Failed to fetch data, Please try again!",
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

module.exports = getDepartmentComplaintByRating;