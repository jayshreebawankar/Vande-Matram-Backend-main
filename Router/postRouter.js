const express = require('express');


const createPost = require('../src/admin/post-management/createPost');
const getAllPost = require('../src/admin/post-management/get-post-list');
const getPostById = require('../src/admin/post-management/get-post-by-id');
const updatePost = require('../src/admin/post-management/update-post');
const getSubdepartmentwisePost = require('../src/admin/post-management/get-subdepartment-wise-post');
const searchPost = require("../src/admin/post-management/serach-post");


const postRouter = express.Router();


postRouter.use('/', createPost);
postRouter.use('/', getAllPost);
postRouter.use('/', getPostById);
postRouter.use('/', updatePost);
postRouter.use('/', getSubdepartmentwisePost);
postRouter.use('/', searchPost);


module.exports = postRouter;