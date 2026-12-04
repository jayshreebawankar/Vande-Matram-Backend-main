const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getNotification = express.Router();

getNotification.get('/get-notification', authenticateUserJWT, async (request, response) => {
    try {
        const { userType } = request;

        //check requesting user is admin or not
        if (userType.toLowerCase() !== "admin") {
            response.status(200).json({
                status: "FAILED",
                message: "You don't have access of this tab",
            });
            return;
        }


        //get notifications from db from db
        const notification = await adminServices.getNotification();
        if (notification.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "notification fetch successfully",
                notification
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "notification not available",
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

module.exports = getNotification;