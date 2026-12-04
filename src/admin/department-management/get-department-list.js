const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAllDepartment = express.Router();
getAllDepartment.get('/get-all-department',authenticateUserJWT ,async(request,response) =>{
    try{
        //get all department from db 
        const result = await adminServices.getAllDepartment();

        if(result?.length > 0){
            response.status(200).json({
                status:"SUCCESS",
                message:"Department fetch successfully",
                department:result,
            });
            return;
        }else{
            response.status(200).json({
                status:"FAILED",
                message:"Department not available",
            });
            return;
        }
    }catch(error){
        response.status(500).json({
            status:"FAILED",
            message:error.message,
        });
        return;
    }
});

module.exports=getAllDepartment;