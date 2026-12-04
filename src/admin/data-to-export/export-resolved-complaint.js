const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportAllResolvedComplaint = express.Router();

exportAllResolvedComplaint.get('/export-all-resolved-complaint', authenticateUserJWT, async (request, response) => {
    try {

        let result = [];

        const noOfRecords = await adminServices.countAllResolvedComplaintToExport();
        if (noOfRecords) {
            const totalPages = Math.ceil(noOfRecords / 25000)
            // get 25k complaint at a time
            for (let i = 1; i <= totalPages; i++) {
                //get data from db
                let data = await await adminServices.getAllResolvedComplaintToExport(i);;
                result.push(...data);
            }
        }


        if (result) {
            //convert json data into excel file & send response
            let __dirname = path.resolve();
            const excelFormatData = result.map((complaint, index) => {
                return {
                    "Serial no": (index + 1),
                    "complaintId": complaint.complaintId,
                    "User Name": `${complaint.personalDetails.firstName} ${complaint.personalDetails.lastName}`,
                    "Email": ["", null, undefined].includes(complaint.personalDetails.email) ? "--" : complaint.personalDetails.email,
                    "Mobile Number": complaint.personalDetails.mobileNumber,
                    "Area Type": complaint.personalDetails.areaType,
                    "City": ["", null, undefined].includes(complaint?.personalDetails?.city) ? "--" : complaint?.personalDetails?.city,
                    "GramPanchayat": ["", null, undefined].includes(complaint?.personalDetails?.gramPanchayat) ? "--" : complaint?.personalDetails?.gramPanchayat,
                    "Landmark": complaint.personalDetails?.landmark,
                    "District": complaint.personalDetails?.district,
                    "Pin Code": ["", null, undefined].includes(complaint?.personalDetails?.pinCode) ? "--" : complaint?.personalDetails?.pinCode,
                    "Complaint Type": complaint.complaintType,
                    "departmentName": complaint.departmentName,
                    "subDepartmentName": complaint.subDepartmentName,
                    "postName": ["", null, undefined].includes(complaint.postName) ? "--" : complaint.postName,
                    "level": complaint.level,
                    "complaint Status": complaint.complaintStatus,
                    "Complaint Description": complaint.complaintDescription,
                    "Creation Date": complaint.creationDate,
                    "Last ActionDate": complaint.updateDate,
                    "Last Action": complaint.logs.length > 0 ? `Complaint ${complaint.logs.pop().action}` : "Complaint Submitted"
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
                message: "Resolved complaint not available!",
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

module.exports = exportAllResolvedComplaint;