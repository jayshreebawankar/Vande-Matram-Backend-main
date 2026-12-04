const express = require('express');


const getDepartmentListWithSubDepartment = require('../src/public portal/get-department-list-with-subDepartment');
const getCount = require('../src/public portal/getCount');
const mobileVerification = require('../src/public portal/mobileVerification');
const raiseComplaint = require('../src/public portal/raise-complaint');
const trackComplaint = require('../src/public portal/track-complaint');
const getFile = require("../src/public portal/get-file-preview");
const websiteVisitorCounter = require("../src/public portal/website-visitors");
const otpVerify = require("../src/public portal/verify-otp");
const getAllDepartment = require('../src/public portal/get-department-list');
const getDepartmentwiseSubDepartment = require('../src/public portal/get-department-wise-subDepartment');
const getComplaintById = require("../src/public portal/get-complaint-by-id");
const resendOtp = require('../src/public portal/resendOtp');
const sendOTPForTrackComplaint = require("../src/public portal/send-otp-for-track-complaint");
const sendOTPForForgetPassword = require("../src/public portal/send-otp-to-forget-password");
const resendOTPToTrackComplaint = require("../src/public portal/resend-otp-for-track-complaint");
const resendOTPToForgetPassword = require("../src/public portal/resend-otp-for-forget-password");


const publicRouter = express.Router();

publicRouter.use('/', getDepartmentListWithSubDepartment);
publicRouter.use('/', getCount);
publicRouter.use('/', mobileVerification);
publicRouter.use('/', raiseComplaint);
publicRouter.use('/', trackComplaint);
publicRouter.use('/', getFile);
publicRouter.use('/', websiteVisitorCounter);
publicRouter.use('/', otpVerify);
publicRouter.use('/', getAllDepartment);
publicRouter.use('/', getDepartmentwiseSubDepartment);
publicRouter.use('/', getComplaintById);
publicRouter.use('/', resendOtp);
publicRouter.use('/', sendOTPForTrackComplaint);
publicRouter.use('/', sendOTPForForgetPassword);
publicRouter.use('/', resendOTPToTrackComplaint);
publicRouter.use('/', resendOTPToForgetPassword);



module.exports = publicRouter;
