const { default: axios } = require('axios');
const express = require('express');
const Joi = require('joi');
const adminServices = require("../services/mongodb-services");


const sendOTPForForgetPassword = express.Router();

sendOTPForForgetPassword.post('/send-otp-for-forget-password', async (request, response) => {
    try {
        const mobileNumber = request.body.mobileNumber;

        const validationSchema = Joi.object({
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        });

        const validationResult = await validationSchema.validateAsync({ mobileNumber: String(mobileNumber) });

        //check user exist or not
        const isUserExist = await adminServices.getUserByMobileNo(Number(mobileNumber));
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User not available with this mobile no, Please check your mobile no!",
            });
            return;
        }



        //user can get only 2 otp in a day
        //check user applied for 2 otp
        const isNoOfAttemptExist = await adminServices.getNoOfOTPAttempt(Number(mobileNumber));
        if (isNoOfAttemptExist && isNoOfAttemptExist?.attempt === 10) {
            response.status(200).json({
                status: "FAILED",
                message: "You have been already used all otp attempt, Please try again after 24 Hours"
            });
            return;
        }

        //generate random otp
        const OTP = Math.floor(1000 + Math.random() * 9000);


        //integrate SMS api , send otp on user mobile number
        const messageRes = await axios.get(`http://sms.adservs.co.in/vb/apikey.php?apikey=${process.env.SMS_API_KEY}&senderid=${process.env.SMS_SENDERID}&number=${mobileNumber}&message=Welcome%20to%20Vande%20Mataram%20Portal%20OTP%20for%20Mobile%20verification%20to%20change%20password%20is%20${OTP}%2C%20vandemataramchanda.in%20-AIITS`);
        if (messageRes.data.status === "Success" && messageRes.data.code === "011") {
            const expireAt = new Date()
            //save otp in db with ttl
            const isOTPSave = await adminServices.saveOTP(Number(mobileNumber), OTP, expireAt);

            //save the no. of attempt applied for otp
            if (!isNoOfAttemptExist) {
                let NoOfAttempt = 1
                const saveNoOfAttempt = await adminServices.saveNoOTPAttempt(Number(mobileNumber), NoOfAttempt)
            } else {
                const NoOfAttempt = isNoOfAttemptExist.attempt + 1;
                const saveNoOfAttempt = await adminServices.updateNoOTPAttempt(Number(mobileNumber), NoOfAttempt)
            }

            if (isOTPSave) {
                response.status(200).json({
                    status: "SUCCESS",
                    message: "OTP send on your mobile number.",
                });
                return;
            } else {
                response.status(200).json({
                    status: "FAILED",
                    message: "Failed to send OTP",
                });
                return;
            }
        } else {
            response.status(200).json({
                status: "FAILED",
                message: messageRes.data.description,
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

module.exports = sendOTPForForgetPassword;