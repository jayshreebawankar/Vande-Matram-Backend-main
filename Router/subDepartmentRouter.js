const express = require('express');


const createSubdepartment = require('../src/admin/sub-department/create-sub-department');
const getAllSubDepartment = require('../src/admin/sub-department/get-sub-department-list');
const getSubDepartmentById = require('../src/admin/sub-department/get-subdepartment-by-id');
const updateSubDepartment = require('../src/admin/sub-department/update-sub-department');
const getDepartmentwiseSubDepartment = require('../src/admin/sub-department/get-departmentwise-subdepartment');
const searchSubDepartment = require('../src/admin/sub-department/search-subDepartment');

const subDepartmentRouter = express.Router();


subDepartmentRouter.use('/', createSubdepartment);
subDepartmentRouter.use('/', getAllSubDepartment);
subDepartmentRouter.use('/', getSubDepartmentById);
subDepartmentRouter.use('/', updateSubDepartment);
subDepartmentRouter.use('/', getDepartmentwiseSubDepartment);
subDepartmentRouter.use('/', searchSubDepartment);


module.exports = subDepartmentRouter;