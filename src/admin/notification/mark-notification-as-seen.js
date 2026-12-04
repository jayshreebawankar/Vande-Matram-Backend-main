const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const Joi = require('joi');

const markAsSeen = express.Router();

markAsSeen.post('/mark-notification-as-seen', authenticateUserJWT, async (request, response) => {
    try {
        const { userType } = request;

        const notificationId = request.body.notificationId;

        //Check validation
        const validationSchema = Joi.object({
            notificationId: Joi.string().required(),
        });

        const validationResult = await validationSchema.validateAsync(request.body);

        //check requesting user is admin or not
        if (userType.toLowerCase() !== "admin") {
            response.status(200).json({
                status: "FAILED",
                message: "You don't have access of this tab",
            });
            return;
        }


        //get notifications from db from db
        const notification = await adminServices.markNotificationAsSeen(notificationId);
        if (notification.acknowledged && notification.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Notification mark as seen successfully",
                notification
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to mark notification as seen",
                notification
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

module.exports = markAsSeen;