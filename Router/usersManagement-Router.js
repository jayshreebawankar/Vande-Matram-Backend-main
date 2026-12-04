const express = require('express');


const createUsers = require('../src/admin/user-management/create-user');
const getAllUsers = require('../src/admin/user-management/get-user-list');
const getUserById = require('../src/admin/user-management/get-user-by-id');
const updateUser = require('../src/admin/user-management/update-user');
const editUser = require("../src/admin/user-management/edit-user-profile");
const editProfileImage = require("../src/admin/user-management/edit-profile-image");
const getProfileImage = require("../src/admin/user-management/get-user-profile-image");
const getImage = require("../src/admin/user-management/preview-image");
const searchUser = require("../src/admin/user-management/search-user");
const createSuperUser = require("../src/admin/merge users/create-super-user");
const getUsersByDepartmentAndSubDepartment = require("../src/admin/user-management/get-users-by-department-and-sub-department");
const getSuperUsers = require("../src/admin/user-management/get-super-user-list");
const updateSuperUser = require("../src/admin/merge users/update-super-user");
const searchSuperUser = require("../src/admin/merge users/search-super-user");



const usersRouter = express.Router();


usersRouter.use('/', createUsers);
usersRouter.use('/', getAllUsers);
usersRouter.use('/', getUserById);
usersRouter.use('/', updateUser);
usersRouter.use('/', editUser);
usersRouter.use('/', editProfileImage);
usersRouter.use('/', getProfileImage);
usersRouter.use('/', getImage);
usersRouter.use('/', searchUser);
usersRouter.use('/', createSuperUser);
usersRouter.use('/', getUsersByDepartmentAndSubDepartment);
usersRouter.use('/', getSuperUsers);
usersRouter.use('/', updateSuperUser);
usersRouter.use('/', searchSuperUser);



module.exports = usersRouter;