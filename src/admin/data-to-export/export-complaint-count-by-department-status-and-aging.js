const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportDepartmentWiseAndAgingWiseComplaintCount = express.Router();

exportDepartmentWiseAndAgingWiseComplaintCount.get('/export-department-wise-complaint-count', authenticateUserJWT, async (request, response) => {
    try {
        const result = await adminServices.getDepartmentAndStatusWiseCount();
        const departmentWiseAgingCount = await adminServices.getDepartmentWisePendingComplaintCount()
        let output = []
        result.forEach((element) => {
            const filterData = departmentWiseAgingCount?.filter((departmentDetails) => departmentDetails._id === element._id)
            output.push({
                count0To15: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "0-15 days")[0]?.count ?? 0,
                count15To25: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "15-25 days")[0]?.count ?? 0,
                count25To30: filterData[0]?.agingData?.filter((countDetails) => countDetails?.daysPending === "25-30 days")[0]?.count ?? 0,
                complaintDetails: element.complaintDetails,
                departmentName: element.departmentName

            })
        });

        if (output) {
            //convert json data into excel file & send response
            let __dirname = path.resolve();
            const excelFormatData = output?.map((complaint, index) => {
                return {
                    "Serial no": (index + 1),
                    "Name of Department": complaint.departmentName,
                    "Pending Complaints in 0-15 days": complaint.count0To15 ?? 0,
                    "Pending Complaints in 15-25 days": complaint.count15To25 ?? 0,
                    "Pending Complaints in 25-30 days": complaint.count25To30 ?? 0,
                    "Resolved Complaints": complaint.complaintDetails.filter((details) => details.status === "resolved")[0]?.numberOfComplaint ?? 0,
                    "Closed Complaints": complaint.complaintDetails.filter((details) => details.status === "closed")[0]?.numberOfComplaint ?? 0,
                    "Re-Open Complaints": complaint.complaintDetails.filter((details) => details.status === "reopen")[0]?.numberOfComplaint ?? 0,
                    "Re-Assigned Complaints": complaint.complaintDetails.filter((details) => details.status === "reassigned")[0]?.numberOfComplaint ?? 0,
                }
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

module.exports = exportDepartmentWiseAndAgingWiseComplaintCount;