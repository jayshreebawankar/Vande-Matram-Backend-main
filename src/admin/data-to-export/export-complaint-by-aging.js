const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportComplaintByAging = express.Router();

exportComplaintByAging.post('/export-complaint-by-aging', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request body
        const complaintStatus = request.body.complaintStatus.toLowerCase();
        const byFilter = request.body.byFilter ?? "creationDate";
        const dataBetween = request.body.dataBetween;


        //Check validation
        const validationSchema = Joi.object().keys({
            complaintStatus: Joi.string().required(),
            byFilter: Joi.string().required()
        });

        const validationResult = await validationSchema.validateAsync({
            byFilter,
            complaintStatus
        });
        const currentDate = new Date();
        let startDate = new Date();
        let endDate = ""
        if (dataBetween === "0 - 20 Days") {
            //get data from 0 to 20 days
            let oldDate = currentDate - 1000 * 60 * 60 * 24 * 20;
            endDate = new Date(oldDate);
        } else if (dataBetween === "21 - 40 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 21;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 40;
            endDate = new Date(beforeDate);
        } else if (dataBetween === "41 - 60 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 41;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 60;
            endDate = new Date(beforeDate);
        } else if (dataBetween === "61 - 80 Days") {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 61;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 80;
            endDate = new Date(beforeDate);
        } else {
            let beforeDate = currentDate - 1000 * 60 * 60 * 24 * 81;
            startDate = new Date(beforeDate);
            beforeDate = currentDate - 1000 * 60 * 60 * 24 * 100;
            endDate = new Date(beforeDate);
        }

        let result = [];

        const noOfRecords = await adminServices.countComplaintByAgingToExport(complaintStatus, startDate, endDate, byFilter);
        if (noOfRecords) {
            const totalPages = Math.ceil(noOfRecords / 25000)
            // get 25k complaint at a time
            for (let i = 1; i <= totalPages; i++) {
                //get data from db
                let data = await adminServices.getComplaintByAgingToExport(complaintStatus, startDate, endDate, byFilter, i);
                result.push(...data);
            }
        }




        //send response to client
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
                message: "Failed to fetch Data, Please try again!",
            });
            return;
        }

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = exportComplaintByAging;