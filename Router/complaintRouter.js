const express = require('express');

const raiseComplaint = require('../src/admin/complaint-management/raise-complaint');
const getComplaintById = require('../src/admin/complaint-management/get-complaint-by-id');
const getStatusWiseComplaint = require('../src/admin/complaint-management/get-status-wise-complaint');
const resolveComplaint = require('../src/admin/complaint-management/resolve-complaint');
const closeComplaint = require('../src/admin/complaint-management/close-complaint');
const reOpenComplaint = require('../src/admin/complaint-management/re-open-complaint');
const assignComplaint = require('../src/admin/complaint-management/assign-complaint');
const getAllResolvedComplaint = require('../src/admin/complaint-management/get-all-resolve-complaint');
const getAllNewAndReopenComplaint = require('../src/admin/complaint-management/get-new-and-reopen-complaint-department-wise');
const getDepartmentPieChartDetails = require("../src/admin/complaint-management/get-department-wise-pie-chart-details");
const getStatusWiseComplaintForDepartment = require("../src/admin/complaint-management/get-status-wise-complaint-for-department");
const departmentWiseGraph = require("../src/admin/graph/departmemt-wise-graph");
const statusWiseGraph = require('../src/admin/graph/status-wise-graph');
const getDepartmentComplaintByStatus = require("../src/admin/complaint-management/get-department-complaint-by-status");
const getAgingGraphData = require("../src/admin/graph/aging-graph");
const getComplaintByAging = require("../src/admin/graph/get-complaint-by-aging-filters");
const userSatisfactionGraph = require("../src/admin/graph/get-user-satisfaction");
const getDepartmentComplaintByRating = require("../src/admin/graph/get-complaint-by-rating-and-department");
const searchResolvedComplaint = require('../src/admin/search-complaints-data/search-resolved-complaints');
const getEscalatedComplaintByDepartment = require("../src/admin/graph/get-department-wise-escalated-complaints");
const getEscalatedGraphDetails = require("../src/admin/graph/get-escalated-graph-details");
const searchStatusWiseComplaintForDepartment = require('../src/admin/search-complaints-data/search-status-wise-complaint-for-department');
const searchDepartmentComplaintByStatus = require('../src/admin/search-complaints-data/search-department-complaint-by-status');
const searchStatusWiseComplaint = require('../src/admin/search-complaints-data/search-status-wise-complaint');
const searchAllNewAndReopenComplaint = require('../src/admin/search-complaints-data/search-new-and-reopen-complaint-department-wise');
const getNotificationCounts = require("../src/admin/notification/get-notification-count");
const getNotification = require("../src/admin/notification/get-notification");
const searchDepartmentComplaintByRating = require('../src/admin/search-complaints-data/search-complaint-by-rating-and-department')
const searchComplaintByAging = require('../src/admin/search-complaints-data/search-complaint-by-aging');
const markAsSeen = require('../src/admin/notification/mark-notification-as-seen');
const deleteNotification = require('../src/admin/notification/delete-notification');
const getEscalatedComplaintByDepartmentBySearch = require("../src/admin/search-complaints-data/search-escalated-complaints");
const rejectComplaint = require("../src/admin/complaint-management/reject-complaint");
const subDepartmentWiseGraph = require("../src/admin/graph/sub-department-wise-graph");
const getSubDepartmentComplaintByStatus = require("../src/admin/complaint-management/get-sub-department-complaint-by-status");
const searchSubDepartmentComplaintByStatus = require("../src/admin/search-complaints-data/search-sub-department-complaint-by-status");

const complaintRouter = express.Router();


complaintRouter.use('/', raiseComplaint);
complaintRouter.use('/', getComplaintById);
complaintRouter.use('/', getStatusWiseComplaint);
complaintRouter.use('/', resolveComplaint);
complaintRouter.use('/', closeComplaint);
complaintRouter.use('/', reOpenComplaint);
complaintRouter.use('/', assignComplaint);
complaintRouter.use('/', getAllResolvedComplaint);
complaintRouter.use('/', getAllNewAndReopenComplaint);
complaintRouter.use('/', getDepartmentPieChartDetails);
complaintRouter.use('/', getStatusWiseComplaintForDepartment);
complaintRouter.use('/', departmentWiseGraph);
complaintRouter.use('/', statusWiseGraph);
complaintRouter.use('/', getDepartmentComplaintByStatus);
complaintRouter.use('/', getAgingGraphData);
complaintRouter.use('/', getComplaintByAging);
complaintRouter.use('/', userSatisfactionGraph);
complaintRouter.use('/', getDepartmentComplaintByRating);
complaintRouter.use('/', searchResolvedComplaint);
complaintRouter.use('/', getEscalatedComplaintByDepartment);
complaintRouter.use('/', getEscalatedGraphDetails);
complaintRouter.use('/', searchStatusWiseComplaintForDepartment);
complaintRouter.use('/', searchDepartmentComplaintByStatus);
complaintRouter.use('/', searchStatusWiseComplaint);
complaintRouter.use('/', searchAllNewAndReopenComplaint);
complaintRouter.use('/', getNotificationCounts);
complaintRouter.use('/', getNotification);
complaintRouter.use('/', searchDepartmentComplaintByRating);
complaintRouter.use('/', searchComplaintByAging);
complaintRouter.use('/', markAsSeen);
complaintRouter.use('/', deleteNotification);
complaintRouter.use('/', getEscalatedComplaintByDepartmentBySearch);
complaintRouter.use('/', rejectComplaint);
complaintRouter.use('/', subDepartmentWiseGraph);
complaintRouter.use('/', getSubDepartmentComplaintByStatus);
complaintRouter.use('/', searchSubDepartmentComplaintByStatus);



module.exports = complaintRouter;