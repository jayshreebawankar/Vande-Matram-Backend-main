const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getUserAccessWiseDepartment = express.Router();

getUserAccessWiseDepartment.get('/get-user-access-wise-departments', authenticateUserJWT, async (request, response) => {
    try {
        const departmentId = request.departmentId;
        const userType = request.userType

        let result
        if (userType === 'admin' || userType === 'customer care') {
            result = await adminServices.getAllDepartment();
        } else if (userType === 'super user') {
            result = await adminServices.getSuperUsersDepartment(request.userId)
        } else {
            result = await adminServices.getUserAccessWiseDepartments(departmentId);
        }
        if (result?.length > 0) {
            return response.status(200).json({
                status: 'SUCCESS',
                message: 'Department fetch successfully',
                result
            })
        } else {
            return response.status(200).json({
                status: 'FAILED',
                message: 'Department not available'
            })
        }
    } catch (error) {
        return response.status(500).json({
            status: 'FAILED',
            message: error.message
        });
    }
});


module.exports = getUserAccessWiseDepartment;
