const express = require('express');


const Registration = require('../src/admin/registration');
const login = require('../src/admin/login');
const resetPassword = require('../src/admin/resetPassword');
const forgetPassword = require('../src/admin/forgetPassword');


const userRouter = express.Router();


userRouter.use('/', Registration);
userRouter.use('/', login);
userRouter.use('/', resetPassword);
userRouter.use('/', forgetPassword);


module.exports = userRouter;