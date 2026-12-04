const express = require('express');

const createDepartment = require('../src/admin/department-management/create-department');
const getAllDepartment = require('../src/admin/department-management/get-department-list');
const getDepartmentById = require('../src/admin/department-management/get-department-by-id');
const updateDepartment = require('../src/admin/department-management/update-department');
const getUserAccessWiseDepartment = require('../src/admin/department-management/get-user-access-wise-department');


const departmentRouter = express.Router();


departmentRouter.use('/', createDepartment);
departmentRouter.use('/', getAllDepartment);
departmentRouter.use('/', getDepartmentById);
departmentRouter.use('/', updateDepartment);
departmentRouter.use('/', getUserAccessWiseDepartment);


module.exports = departmentRouter;