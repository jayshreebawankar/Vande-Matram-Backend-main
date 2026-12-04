const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const searchPost = express.Router();

searchPost.post('/search-post', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString //search string
        const page = request.body.page ? Number(request.body.page) : 1 //page no for pagination


        //get all users from db
        const result = await adminServices.getPostBySearch(searchString.replace(/[^\w ]/g, ''), page);
        if (result.posts.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "post fetch successfully",
                post: result.posts,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Post Not available for selected filter",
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

module.exports = searchPost;