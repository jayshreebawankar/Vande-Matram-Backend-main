const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const reOpenComplaint = express.Router();

reOpenComplaint.post('/re-open-complaint', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request(i.e token);
        const { userName, userId, userType, departmentName, subDepartmentName, postName, level } = request;

        //extract data from request 
        const complaintId = request.body.complaintId;
        const reason = request.body.reason;

        //Check validation
        let validationSchema = Joi.object({
            complaintId: Joi.string().required(),
            reason: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync({ complaintId, reason });

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (!isComplaintExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not exist,Please check complaintId!",
            });
            return;
        };

        // check complaint is already reopen or not
        const isComplaintIsReopen = await adminServices.isComplaintReopen(complaintId);
        if (isComplaintIsReopen) {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint already reopen!",
            });
            return;
        };

        // check not to reopen closed complaint
        const isComplaintIsClosed = await adminServices.isComplaintClosed(complaintId);
        if (isComplaintIsClosed) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't reopen closed complaint!",
            });
            return;
        };

        // check complaint is rejected or not 
        const isComplaintIsRejected = await adminServices.isComplaintRejected(complaintId);
        if (isComplaintIsRejected) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't reopen rejected complaint!",
            });
            return;
        };


        //object to track the complaint actions
        const log = {
            userType,
            actionDate: new Date(),
            departmentName: departmentName ?? "",
            subDepartmentName: subDepartmentName ?? "",
            postName: postName ?? "",
            level: level ?? "",
            action: "reopened",
            actionBy: {
                userName,
                userId
            },
            comment: reason,
            documentArray: []
        };

        const dataToUpdate = {
            $set: {
                complaintStatus: "reopen",
                departmentStatus: "reopen",
                updateDate: new Date(),
                isComplaintEscalated: false
            },
            $push: {
                logs: log,
                comment: reason
            },

        };

        //mark complaint as re-open and send response to client
        const isComplaintReopen = await adminServices.reopenComplaint(complaintId, dataToUpdate);
        if (isComplaintReopen && isComplaintReopen.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint mark as Re-open successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to mark Complaint as Re-open!",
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

module.exports = reOpenComplaint;