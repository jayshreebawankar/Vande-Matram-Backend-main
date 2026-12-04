const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getComplaintById = express.Router();
getComplaintById.post('/get-complaint-by-id', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const complaintId = request.body.complaintId;

        //Check validation
        const validationSchema = Joi.object({
            complaintId: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync(request.body);


        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (isComplaintExist) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint details fetch successfully.",
                complaint: {
                    ...isComplaintExist,
                    logs: isComplaintExist.logs.reverse()
                },
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not available, Please check complaintId!",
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

module.exports = getComplaintById;