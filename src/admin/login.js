const express = require('express');
const adminServices = require("../services/mongodb-services");
const Joi = require('joi');
const bcrypt = require('bcryptjs');
const generateToken = require('../authentication/generate-jwt');

const login = express.Router();
login.post('/login', async (request, response) => {
    try {
        //extract data from request body
        const userId = request.body.userId;
        const password = request.body.password;

        //check validation
        const validationSchema = Joi.object({
            userId: Joi.string().required(),
            password: Joi.string().required().min(8).max(20),
        });
        const validationResult = await validationSchema.validateAsync(request.body);

        //check user exists or not
        const isUserExist = await adminServices.findUserById(userId);
        if (!isUserExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Invalid user! ,please check userId ",
            });
            return;
        };

        //compare pasword with password in database
        const comparePasswords = await bcrypt.compareSync(password, isUserExist.password);

        if (comparePasswords) {
            
            const userDetails = {
                userId: userId,
                name: isUserExist.userName,
                email: isUserExist.email,
                userType: isUserExist.userType,
                mobileNumber: isUserExist.mobileNumber,
                departmentName: isUserExist.departmentName ?? "",
                subDepartmentName: isUserExist.subDepartmentName ?? "",
                postName: isUserExist.postName ?? "",
                level: isUserExist.level ?? "",
            }
            
            //generate token
            const jwtToken = generateToken(userDetails);
            if (jwtToken) {
                response.status(200).json({
                    status: "SUCCESS",
                    message: "Login Successfully",
                    jwtToken,
                    userDetails,
                });
                return;
            }
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Incorrect password! ,check your password ",
            });
            return;
        }

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    }
});


module.exports = login;