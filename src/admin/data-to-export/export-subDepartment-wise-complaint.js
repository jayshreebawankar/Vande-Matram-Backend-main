const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");
const Joi = require('joi');



const exportSubDepartmentWiseComplaint = express.Router();


exportSubDepartmentWiseComplaint.post('/export-subdepartment-wise-complaint', authenticateUserJWT, async (request, response) => {
    try {
        const isExport = request.body.isExport;
        const filterBy = request.body.filterBy;
        const complaintStatus = request.body.complaintStatus ?? "all";
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //extract data from token
        const userType = request?.userType;

        //Check validation
        const validationSchema = Joi.object({
            complaintStatus: Joi.string().required(),
        });

        const validationResult = await validationSchema.validateAsync({ complaintStatus });

        let departmentId;
        let subDepartmentId;
        let postId;
        let level;

        if (isExport === true) {
            departmentId = request.body.departmentId;
            subDepartmentId = request.body.subDepartmentId;
        } else {
            departmentId = request.departmentId;
            subDepartmentId = request.subDepartmentId;
            postId = request.postId;
            level = request.level;
        }

        let result = [];

        if (userType?.toLowerCase() === "department user") {
            const noOfRecords = await adminServices.countNumberOfComplaintToExport(isExport, filterBy, departmentId, subDepartmentId, postId, level, complaintStatus,startDate, endDate,);
            if (noOfRecords) {
                const totalPages = Math.ceil(noOfRecords / 25000)
                // get 25k complaint at a time
                for (let i = 1; i <= totalPages; i++) {
                    //get data from db
                    let data = await adminServices.getSubdepartmentWiseComplaintToExport(isExport, filterBy, departmentId, subDepartmentId, postId, level, complaintStatus,startDate, endDate, i);
                    result.push(...data);
                }
            }
        } else if (userType?.toLowerCase() === "super user") {
            const users = request.users;
            //count the no of record
            const noOfRecords = await adminServices.countNumberOfComplaintSubDepartmentWise(isExport, filterBy, users, complaintStatus,departmentId,subDepartmentId, startDate, endDate,);
            console.log('inside super user', noOfRecords);
            if (noOfRecords) {
                const totalPages = Math.ceil(noOfRecords / 25000)
                // get 25k complaint at a time
                for (let i = 1; i <= totalPages; i++) {
                    let data = await adminServices.exportSubDepartmentWiseComplaint(isExport, filterBy, users, complaintStatus,departmentId,subDepartmentId, startDate, endDate, i);
                    result.push(...data);
                }
            }
        } else {
            const noOfRecords = await adminServices.countStatusWiseComplaintToExportForCustomerUser(isExport, filterBy, departmentId, subDepartmentId, complaintStatus, startDate, endDate);
            if (noOfRecords) {
                const totalPages = Math.ceil(noOfRecords / 25000)
                for (let i = 1; i <= totalPages; i++) {
                    let data = await adminServices.getStatusWiseComplaintToExport(isExport, filterBy, departmentId, subDepartmentId, complaintStatus, startDate, endDate, i);
                    result.push(...data);
                }
            }

        }

        let excelFormatData = [];
        let __dirname = path.resolve();
        if (result?.length > 0) {
            //convert json data into excel file & send response to client
            excelFormatData = result.map((complaint, index) => {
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
        } else {
            excelFormatData.push({
                "Serial no": '',
                "complaintId": '',
                "User Name": '',
                "Email": '',
                "Mobile Number": '',
                "Area Type": '',
                "City": '',
                "GramPanchayat": '',
                "Landmark": '',
                "District": '',
                "Pin Code": '',
                "Complaint Type": '',
                "departmentName": '',
                "subDepartmentName": '',
                "postName": '',
                "level": '',
                "complaint Status": '',
                "Complaint Description": '',
                "Creation Date": '',
                "Last ActionDate": '',
                "Last Action": ''
            })
        }

        const workBook = XLSX.utils.book_new()
        const workSheet = XLSX.utils.json_to_sheet(excelFormatData)
        XLSX.utils.book_append_sheet(workBook, workSheet)
        XLSX.writeFile(workBook, `complaint.xlsx`)
        const excelFilePath = path.join(__dirname, `./complaint.xlsx`);
        response.sendFile(excelFilePath)

    } catch (error) {
        console.log('inside error', error);
        return response.status(500).json({
            status: 'FAILED',
            message: error.message
        })
    }
});


module.exports = exportSubDepartmentWiseComplaint;
