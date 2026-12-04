const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getUserList = express.Router();
getUserList.get('/get-user-list', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1


        //get all users from db
        const result = await adminServices.getUsers(page);
        if (result.users.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Users list fetch successfully",
                users: result.users,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "users Not available",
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

module.exports = getUserList;