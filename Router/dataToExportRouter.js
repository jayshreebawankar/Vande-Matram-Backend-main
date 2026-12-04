const express = require('express');


const exportStatusWiseComplaint = require('../src/admin/data-to-export/export-status-wise-complaint');
const exportStatusWiseComplaintForDepartment = require('../src/admin/data-to-export/export-status-wise-complaint-for-department');
const exportAllNewAndReopenComplaint = require('../src/admin/data-to-export/export-new-and-reopen-complaint-department-wise');
const exportAllResolvedComplaint = require('../src/admin/data-to-export/export-resolved-complaint');
const exportDepartmentComplaintByStatus = require('../src/admin/data-to-export/export-department-complaint-by-status');
const exportComplaintByAging = require('../src/admin/data-to-export/export-complaint-by-aging');
const exportDepartmentComplaintByRating = require('../src/admin/data-to-export/export-department-complaint-by-rating');
const exportEscalatedComplaint = require("../src/admin/data-to-export/export-escalated-complaints");
const exportDepartmentWiseAndAgingWiseComplaintCount = require("../src/admin/data-to-export/export-complaint-count-by-department-status-and-aging");
const exportUserList = require("../src/admin/data-to-export/export-user-list");
const exportSuperUserList = require("../src/admin/data-to-export/export-super-user-list");
const exportSubDepartmentWiseComplaint = require('../src/admin/data-to-export/export-subDepartment-wise-complaint');
const exportSubDepartmentComplaintByStatus = require("../src/admin/data-to-export/export-sub-department-complaint-by-status");
const exportSubDepartmentWiseComplaintCount = require('../src/admin/data-to-export/export-sub-department-wise-complaint-count');

const dataToExportRouter = express.Router();


dataToExportRouter.use('/', exportStatusWiseComplaint);
dataToExportRouter.use('/', exportStatusWiseComplaintForDepartment);
dataToExportRouter.use('/', exportAllNewAndReopenComplaint);
dataToExportRouter.use('/', exportAllResolvedComplaint);
dataToExportRouter.use('/', exportDepartmentComplaintByStatus);
dataToExportRouter.use('/', exportComplaintByAging);
dataToExportRouter.use('/', exportDepartmentComplaintByRating);
dataToExportRouter.use('/', exportEscalatedComplaint);
dataToExportRouter.use('/', exportDepartmentWiseAndAgingWiseComplaintCount);
dataToExportRouter.use('/', exportUserList);
dataToExportRouter.use('/', exportSuperUserList);
dataToExportRouter.use('/', exportSubDepartmentWiseComplaint);
dataToExportRouter.use('/', exportSubDepartmentComplaintByStatus);
dataToExportRouter.use('/', exportSubDepartmentWiseComplaintCount);




module.exports = dataToExportRouter;