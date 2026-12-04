const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAllPost = express.Router();

getAllPost.get('/get-all-post', authenticateUserJWT, async (request, response) => {
    try {
        //extract page no of pagination
        let page = Number(request.query.page) || 1

        //get all post from db
        const result = await adminServices.getAllPost(page);

        if (result.posts.length > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Post fetch successfully",
                post: result.posts,
                totalPages: result.totalPages
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Post not available",
            });
            return;
        }
    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message
        });
        return;
    }
});

module.exports = getAllPost;