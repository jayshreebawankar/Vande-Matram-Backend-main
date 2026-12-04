const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchSuperUser = express.Router();

searchSuperUser.post('/search-super-user', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination

        //get  super users from db
        const result = await adminServices.getSuperUserBySearch(searchString.replace(/[^\w ]/g, ''), page);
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

module.exports = searchSuperUser;