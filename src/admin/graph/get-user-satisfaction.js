const express = require('express');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const userSatisfactionGraph = express.Router();

userSatisfactionGraph.post('/get-user-satisfaction-data', authenticateUserJWT, async (request, response) => {
    try {
        //Extract data from body
        const startDate = request.body.startDate;
        const endDate = request.body.endDate;

        //get data from db
        const result = await adminServices.getDepartmentWiseGraphData(startDate, endDate);
       
        let departments = [];
        let oneStarRating = [];
        let twoStarRating = [];
        let threeStarRating = [];
        let fourStarRating = [];
        let fiveStarRating = [];
        let reopenCount = [];

        //iterate through loop & calculated the status wise complaints;
        result.forEach(element => {
            const statusWiseCount = {
                "one": 0,
                "two": 0,
                "three": 0,
                "four": 0,
                "five": 0,
                "reopen": 0
            };
            //set data according to requirement
            element?.complaints?.forEach(complaint => {
                if (complaint.complaintStatus === "closed") {
                    //count the rating
                    if (complaint?.rating === 1) {
                        statusWiseCount.one += 1
                    } else if (complaint?.rating === 2) {
                        statusWiseCount.two += 1
                    } else if (complaint?.rating === 3) {
                        statusWiseCount.three += 1
                    } else if (complaint?.rating === 4) {
                        statusWiseCount.four += 1
                    } else if (complaint?.rating === 5) {
                        statusWiseCount.five += 1
                    } else {
                        if (complaint.departmentStatus === "reopen") {
                            statusWiseCount.reopen += 1
                        }
                    }
                }

            });

            //insert count object in each department object
            if (statusWiseCount.reopen !== 0 || statusWiseCount.one !== 0 || statusWiseCount.two !== 0 || statusWiseCount.three !== 0 || statusWiseCount.four !== 0 || statusWiseCount.five !== 0) {

                departments.push({
                    departmentId: element._id,
                    departmentName: element.departmentName,
                });
                reopenCount.push(statusWiseCount.reopen || "");
                oneStarRating.push(statusWiseCount.one || "");
                twoStarRating.push(statusWiseCount.two || "");
                threeStarRating.push(statusWiseCount.three || "");
                fourStarRating.push(statusWiseCount.four || "");
                fiveStarRating.push(statusWiseCount.five || "");
            }

        });
        const graphData = {
            departments,
            reopenCount,
            oneStarRating,
            twoStarRating,
            threeStarRating,
            fourStarRating,
            fiveStarRating,
        };
        if (graphData) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Graph data  fetch Successfully",
                graphData
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Data not available",
            });
            return;
        };

    } catch (error) {
        response.status(500).json({
            status: "FAILED",
            message: error.message,
        });
        return;
    };
});

module.exports = userSatisfactionGraph;