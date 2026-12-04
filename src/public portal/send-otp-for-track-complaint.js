const express = require('express');
const Joi = require('joi');
const adminServices = require('../services/mongodb-services');
const axios = require("axios");

const sendOTPForTrackComplaint = express.Router();

sendOTPForTrackComplaint.post('/send-otp-for-track-complaint', async (request, response) => {
    try {
        //extract data from request body
        const mobileNumber = request.body.mobileNumber;

        //Check validation
        const validationSchema = Joi.object({
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
        });

        const validationResult = await validationSchema.validateAsync({
            mobileNumber: String(mobileNumber),
        });


        //Check complaint register with this mobile no
        const isComplaintExist = await adminServices.getComplaintByMobileNo(Number(mobileNumber));
        if (isComplaintExist.length === 0) {
            response.status(200).json({
                status: "FAILED",
                message: "No complaint registered on this number",
            });
            return;
        }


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
        const messageRes = await axios.get(`http://sms.adservs.co.in/vb/apikey.php?apikey=${process.env.SMS_API_KEY}&senderid=${process.env.SMS_SENDERID}&number=${mobileNumber}&message=Welcome%20to%20Vande%20Mataram%20Portal%20OTP%20for%20Mobile%20verification%20to%20track%20the%20complaint%20%2C%20%20is%20${OTP}%2C%20vandemataramchanda.in%20-AIITS`);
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

module.exports = sendOTPForTrackComplaint;