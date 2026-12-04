const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const closeComplaint = express.Router();

closeComplaint.post('/close-complaint', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request(i.e. token)
        const { userName, userId, userType } = request;

        //extract data from request body
        const complaintId = request.body.complaintId;
        const feedback = request.body.feedback;
        const rating = request.body.rating

        //Check validation
        let validationSchema = Joi.object({
            complaintId: Joi.string().required(),
            feedback: Joi.string().required(),
            rating: Joi.number().required(),
        });

        const validationResult = await validationSchema.validateAsync({ complaintId, feedback, rating });

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (!isComplaintExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint does not exist. Please check complaint Id.",
            });
            return;
        };

        // check complaint is already mark as closed or not 
        const isComplaintIsClosed = await adminServices.isComplaintClosed(complaintId);
        if (isComplaintIsClosed) {
            response.status(200).json({
                status: "FAILED",
                message: "A complaint has already been marked as closed!",
            });
            return;
        };

        // check complaint is rejected or not 
        const isComplaintIsRejected = await adminServices.isComplaintRejected(complaintId);
        if (isComplaintIsRejected) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't close rejected  complaint!",
            });
            return;
        };


        //object to track the complaint actions
        const log = {
            userType,
            actionDate: new Date(),
            action: "closed",
            actionBy: {
                userName,
                userId
            },
            comment: feedback,
            documentArray: []
        }

        const dataToUpdate = {
            $set: {
                complaintStatus: "closed",
                departmentStatus: "closed",
                feedback: feedback,
                rating: Number(rating),
                updateDate: new Date()
            },
            $push: {
                logs: log,
                comment: feedback,
            }
        };

        //mark complaint as closed and send response to client
        const isComplaintClosed = await adminServices.colseComplaint(complaintId, dataToUpdate);
        if (isComplaintClosed && isComplaintClosed.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: `Complaint ${complaintId} mark as Closed successfully`,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to mark Complaint as Closed!",
            });
            return;
        };

    } catch (error) {
        response.status(200).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = closeComplaint;