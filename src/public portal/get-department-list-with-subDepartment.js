const express = require('express');
const adminServices = require('../services/mongodb-services');

const getDepartmentListWithSubDepartment = express.Router();

getDepartmentListWithSubDepartment.get('/get-department-list-with-subdepartment'  ,async(request ,response) =>{
    try {
        //get all department 
        const result = await adminServices.getAllDepartmentwithSubDepartment();
        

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
        };
    } catch (error) {
        response.status(500).json({
            status:"FAILED",
            message:error.message,
        });
        return;
    };
});

module.exports=getDepartmentListWithSubDepartment;