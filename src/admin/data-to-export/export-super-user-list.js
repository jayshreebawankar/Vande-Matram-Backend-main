const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const XLSX = require("xlsx");
const path = require("path");

const exportSuperUserList = express.Router();

exportSuperUserList.post('/export-super-user-list', authenticateUserJWT, async (request, response) => {
    try {
        const searchString = request.body.searchString;

        let result = [];

        const noOfRecords = await adminServices.countSuperUserToExport(searchString);
        if (noOfRecords) {
            const totalPages = Math.ceil(noOfRecords / 25000)
            // get 25k complaint at a time
            for (let i = 1; i <= totalPages; i++) {
                //get data from db
                let data = await adminServices.getSuperUserToExport(i, searchString);;
                result.push(...data);
            }
        }


        if (result) {
            //convert json data into excel file & send response
            let __dirname = path.resolve();
            const excelFormatData = result.map((user, index) => {
                let department = "", subDepartment = "", level = "", post = ""
                user.users.forEach((ele, idx) => {
                    let count = idx + 1;
                    department += `${count}-${ele.departmentName} ,`
                    subDepartment += `${count}-${ele.subDepartmentName} ,`
                    level += `${count}-${ele.level} ,`
                    post += `${count}-${ele.postName} ,`
                })
                return {
                    "Serial no": (index + 1),
                    "Name": user?.userName,
                    "UserId": user?.userId,
                    "Password": "Password@123",
                    "User Type": user?.userType,
                    "Mobile Number": user?.mobileNumber,
                    "Email": user.email,
                    "department": department,
                    "Sub Department": subDepartment,
                    "Post": post,
                    "Level": level,
                }
            })
            const workBook = XLSX.utils.book_new()

            const workSheet = XLSX.utils.json_to_sheet(excelFormatData);


            // set column widths
            workSheet['!cols'] = [
                { width: 5 }, // serial no column
                { width: 20 }, // name column
                { width: 20 }, // userId column
                { width: 15 }, // Password column
                { width: 15 }, // mobile no column
                { width: 30 }, // email column
                { width: 40 }, // department column
                { width: 40 }, // subdepartment column
                { width: 40 }, // post column
                { width: 40 }, // level column
            ];





            // add nested fields as additional columns
            // xlsx.utils.sheet_add_aoa(workSheet, excelFormatData.map(row => {
            //     return row.departmentDetails.map(dept => {
            //         return dept.Department + ' - ' + dept.SubDepartment + ' - ' + dept.SubDepartment;
            //     });
            // }));
            // write the worksheet to a file
            XLSX.utils.book_append_sheet(workBook, workSheet, 'users');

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
        console.log("error", error)
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    }
});

module.exports = exportSuperUserList;