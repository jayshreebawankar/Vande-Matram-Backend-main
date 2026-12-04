const express = require('express');
const adminServices = require("../services/mongodb-services");
const Joi = require('joi');
const generateUniqueId = require('generate-unique-id');
const bcrypt = require('bcryptjs');

const Registration = express.Router();

Registration.post('/registration', async (request, response, next) => {
    try {
        //extract data from body
        let { name, mobileNumber, email, password, userType } = request.body;


        //check validation
        const validationSchema = Joi.object({
            name: Joi.string().required(),
            email: Joi.string().email().required(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            userType: Joi.string().required(),
            password: Joi.string().required().min(8).max(20),
        });
        const validationResult = await validationSchema.validateAsync({name,email,userType,password,mobileNumber:String(mobileNumber)});

        //check requesting user have already exist or not
        const isUserAlreadyExist = await adminServices.searchUserByMobileNo(Number(mobileNumber));

        if (isUserAlreadyExist) {
            response.status(200).json({
                status: "FAILED",
                message: "User already exist, Please try again with new Mobile no."
            });
            return;
        };

        //generate user ID
        const userId = generateUniqueId({
            length: 10,
            useLetters: true,
            useNumbers: true,
            includeSymbols: ['@', "#", "&", "|", "$", ".", ",", "?", "="],
        });

        //hash password
        const hashPassword = await bcrypt.hashSync(password, 14)


        const dataToInsert = {
            name,
            mobileNumber: Number(mobileNumber),
            email,
            userId,
            password: hashPassword,
            userType,
        }
        const result = await adminServices.registration(dataToInsert);
        if (result.acknowledged) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Registered Successfully",
            })
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to registered! ",
            })
        }

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    }
});

module.exports = Registration;