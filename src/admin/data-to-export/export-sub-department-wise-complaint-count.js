const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportSubDepartmentWiseComplaintCounts = express.Router();

exportSubDepartmentWiseComplaintCounts.get('/export-sub-department-wise-complaint-count', authenticateUserJWT, async (request, response) => {
    try {
        const departmentId = request.query.departmentId;
        const result = await adminServices.getSubDepartmentAndStatusWiseCount(departmentId);
        const SubDepartmentWiseAgingCount = await adminServices.getSubDepartmentWisePendingComplaintCount(departmentId)
        let output = []
        result.forEach((element) => {
            const filterData = SubDepartmentWiseAgingCount?.filter((subDepartmentDetails) => subDepartmentDetails._id === element._id)
            output.push({
                count0To15: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "0-15 days")[0]?.count ?? 0,
                count15To25: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "15-25 days")[0]?.count ?? 0,
                count25To30: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "25-30 days")[0]?.count ?? 0,
                complaintDetails: element.complaintDetails,
                departmentName: element.departmentName,
                subDepartmentName: element.subDepartmentName

            })
        });
        const finalData = output?.sort((a, b) => {
            // Use the localeCompare method to perform a case-insensitive sort
            return a.departmentName?.toLowerCase()?.localeCompare(b.departmentName.toLowerCase());
        });

        if (output) {
            //convert json data into excel file & send response
            let __dirname = path.resolve();
            const excelFormatData = finalData?.map((complaint, index) => {
                return {
                    "Serial no": (index + 1),
                    "Name of Department": complaint.departmentName,
                    "Name of Sub Department": complaint.subDepartmentName,
                    "Pending Complaints in 0-15 days": complaint.count0To15 ?? 0,
                    "Pending Complaints in 15-25 days": complaint.count15To25 ?? 0,
                    "Pending Complaints in 25-30 days": complaint.count25To30 ?? 0,
                    "Resolved Complaints": complaint.complaintDetails.filter((details) => details.status === "resolved")[0]?.numberOfComplaint ?? 0,
                    "Closed Complaints": complaint.complaintDetails.filter((details) => details.status === "closed")[0]?.numberOfComplaint ?? 0,
                    "Re-Open Complaints": complaint.complaintDetails.filter((details) => details.status === "reopen")[0]?.numberOfComplaint ?? 0,
                    "Re-Assigned Complaints": complaint.complaintDetails.filter((details) => details.status === "reassigned")[0]?.numberOfComplaint ?? 0,
                }
            })
            //count total record
            excelFormatData.push({
                "Serial no": "",
                "Name of Department": "Total",
                "Name of Sub Department": "",
                "Pending Complaints in 0-15 days": excelFormatData.reduce((pre, curr) => pre + curr["Pending Complaints in 0-15 days"], 0),
                "Pending Complaints in 15-25 days": excelFormatData.reduce((pre, curr) => pre + curr["Pending Complaints in 15-25 days"], 0),
                "Pending Complaints in 25-30 days": excelFormatData.reduce((pre, curr) => pre + curr["Pending Complaints in 25-30 days"], 0),
                "Resolved Complaints": excelFormatData.reduce((pre, curr) => pre + curr["Resolved Complaints"], 0),
                "Closed Complaints": excelFormatData.reduce((pre, curr) => pre + curr["Closed Complaints"], 0),
                "Re-Open Complaints": excelFormatData.reduce((pre, curr) => pre + curr["Re-Open Complaints"], 0),
                "Re-Assigned Complaints": excelFormatData.reduce((pre, curr) => pre + curr["Re-Assigned Complaints"], 0),
            })
            const workBook = XLSX.utils.book_new()

            const workSheet = XLSX.utils.json_to_sheet(excelFormatData)

            XLSX.utils.book_append_sheet(workBook, workSheet)
            XLSX.writeFile(workBook, `complaint.xlsx`)
            const excelFilePath = path.join(__dirname, `./complaint.xlsx`);
            response.sendFile(excelFilePath)
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not available",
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

module.exports = exportSubDepartmentWiseComplaintCounts;