const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportUserList = express.Router();

exportUserList.post('/export-user-list', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString;

        let result = [];

        const noOfRecords = await adminServices.countUserToExport(searchString);
        if (noOfRecords) {
            const totalPages = Math.ceil(noOfRecords / 25000)
            // get 25k complaint at a time
            for (let i = 1; i <= totalPages; i++) {
                //get data from db
                let data = await adminServices.getUserToExport(i, searchString);;
                result.push(...data);
            }
        }


        if (result) {
            //convert json data into excel file & send response
            let __dirname = path.resolve();
            const excelFormatData = result.map((user, index) => {
                return {
                    "Serial no": (index + 1),
                    "Name": user?.userName,
                    "UserId": user?.userId,
                    "Password": "Password@123",
                    "User Type": user?.userType,
                    "Department": user?.departmentName ?? "--",
                    "Sub Department": user?.subDepartmentName ?? "--",
                    "Post": user?.postName ?? "--",
                    "Level": user?.level ?? "--",
                    "Mobile Number": user?.mobileNumber,
                    "Email": user.email

                }
            })
            const workBook = XLSX.utils.book_new()

            const workSheet = XLSX.utils.json_to_sheet(excelFormatData)

            XLSX.utils.book_append_sheet(workBook, workSheet)
            XLSX.writeFile(workBook, `userList.xlsx`)
            const excelFilePath = path.join(__dirname, `./userList.xlsx`);
            response.sendFile(excelFilePath)
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "User not available!",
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

module.exports = exportUserList;