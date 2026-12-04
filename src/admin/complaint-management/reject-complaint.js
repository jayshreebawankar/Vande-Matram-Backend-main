const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');



const rejectComplaint = express.Router();

rejectComplaint.post('/reject-complaint', authenticateUserJWT, async (request, response) => {
    try {
        const complaintId = request.body.complaintId
        const comment = request.body.comment
        
        //extract data from request(i.e. token)
        const { userType, userName, userId, departmentName, subDepartmentName, postName, level } = request;


        //Check validation
        const validationSchema = Joi.object({
            complaintId: Joi.string().required(),
            comment: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync({ complaintId, comment });

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (!isComplaintExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not exist",
            });
            return;
        };




        // check complaint is already mark as rejected or not 
        const isComplaintIsRejected = await adminServices.isComplaintRejected(complaintId);
        if (isComplaintIsRejected) {
            response.status(200).json({
                status: "FAILED",
                message: "The complaint already marks as rejected.",
            });
            return;
        };

        //check not to resolved closed complaint
        const isComplaintIsClosed = await adminServices.isComplaintClosed(complaintId);
        if (isComplaintIsClosed) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't reject a closed complaint!"
            });
            return;
        };

        //object to track the complaint actions
        let log = {
            userType: userType === "super user" ? "department user" : userType,
            actionDate: new Date(),
            departmentName,
            subDepartmentName,
            postName,
            level,
            action: "rejected",
            actionBy: {
                userName,
                userId
            },
            comment: comment,
            documentArray: []
        };



        let dataToUpdate = {
            $set: {
                complaintStatus: "rejected",
                departmentStatus: "rejected",
                updateDate: new Date(),
                solution: comment,
                isComplaintEscalated: false
            },
            $push: {
                logs: log,
                comment: comment
            }
        };


        //mark complaint as rejected and send response to client
        const isComplaintResolved = await adminServices.markComplaintAsRejectComplaint(complaintId, dataToUpdate)
        if (isComplaintResolved && isComplaintResolved.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: `Complaint Mark as rejected Successfully.`,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: `Failed to mark complaint as reject`,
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

module.exports = rejectComplaint;