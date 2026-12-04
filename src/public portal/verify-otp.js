const express = require('express');
const Joi = require('joi');
const adminServices = require("../services/mongodb-services");


const otpVerify = express.Router();

otpVerify.post('/otp-verify', async (request, response) => {
    try {
        const mobileNumber = request.body.mobileNumber;
        const otp = request.body.otp;

        const validationSchema = Joi.object({
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            otp: Joi.string().length(4).pattern(/^[0-9]+$/).required(),
        });

        const validationResult = await validationSchema.validateAsync({ mobileNumber: String(mobileNumber), otp: String(otp) });

        //check otp exist or not
        const isOTPExist = await adminServices.getOTPByMobileNo(Number(mobileNumber));
        if (isOTPExist.length === 0) {
            response.status(200).json({
                status: "EXPIRED",
                message: "OTP expired try to resend!",
            });
            return;
        }

        //verify otp
        if (isOTPExist[isOTPExist.length - 1].OTP === otp) {
            response.status(200).json({
                status: "SUCCESS",
                message: "OTP verify Successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "OTP Mismatch",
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

module.exports = otpVerify;