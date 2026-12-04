const express = require('express');
const app = express();


const userRouter = require('./Router/userRouter');
const departmentRouter = require('./Router/departmentRouter');
const subDepartmentRouter = require('./Router/subDepartmentRouter');
const postRouter = require('./Router/postRouter');
const usersManagementRouter = require('./Router/usersManagement-Router');
const complaintRouter = require('./Router/complaintRouter');
const publicRouter = require('./Router/publicRouter');
const dataToExportRouter = require('./Router/dataToExportRouter');


app.use('/user', userRouter);
app.use('/department', departmentRouter);
app.use('/sub-department', subDepartmentRouter);
app.use('/post-department', postRouter);
app.use('/user-department', usersManagementRouter);
app.use('/complaint-management' ,complaintRouter);
app.use('/public-portal' ,publicRouter);
app.use('/data-to-export',dataToExportRouter);



module.exports = app;