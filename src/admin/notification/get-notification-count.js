const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getNotificationCounts = express.Router();

getNotificationCounts.get('/get-notification-counts', authenticateUserJWT, async (request, response) => {
    try {
        const { userType } = request;

        let notificationCount = 0;
        let notificationTabCount = 0;
        //notification count For admin
        if (userType.toLowerCase() === "admin") {
            notificationCount = await adminServices.getEscalatedComplaintCount();
            notificationTabCount = await adminServices.getUnseenNotificationCount()
        }

        //notification count for customer care
        if (userType.toLowerCase() === "customer care") {
            notificationCount = await adminServices.getResolvedComplaintCount();
        }

        //notification count for department user
        if (userType.toLowerCase() === "department user") {
            const { departmentId, subDepartmentId, postId, level } = request;
            notificationCount = await adminServices.getDepartmentComplaintCount(departmentId, subDepartmentId, postId, level);
        }

        if (userType.toLowerCase() === "super user") {
            const users = request.users;
            notificationCount = await adminServices.getSuperComplaintCount(users);
        }

        if (notificationCount) {
            response.status(200).json({
                status: "SUCCESS",
                message: "notification Count fetch successfully",
                notificationCount,
                notificationTabCount
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "count not available",
                notificationCount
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

module.exports = getNotificationCounts;