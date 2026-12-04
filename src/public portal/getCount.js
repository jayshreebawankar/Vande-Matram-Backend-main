const express = require('express');
const adminServices = require('../services/mongodb-services');

const getCount = express.Router();

getCount.get('/get-count', async (request, response) => {
    try {
        const totalComplaintCount = await adminServices.getTotalComplaintCounts();
        const totalInprogressCount = await adminServices.getInProgressComplaintCount();
        const totalClosedCount = await adminServices.getClosedComplaintCount();
        const totalReopenCount = await adminServices.getReopenComplaintCount();
        const websiteVisitor = await adminServices.getWebsiteVisitor();
        const inprogressPercentage = ((totalInprogressCount * 100) / totalComplaintCount).toFixed(2);
        const reopenPercentage = ((totalReopenCount * 100) / totalComplaintCount).toFixed(2);
        const resolvedPercentage = ((totalClosedCount * 100) / totalComplaintCount).toFixed(2);

        const countsArray = [
            {
                title: "Total Complaints",
                count: totalComplaintCount,
                percentage: 100,
                color: "#5ECBC4"
            },
            {
                title: "In Process",
                count: totalInprogressCount,
                percentage: Number(inprogressPercentage),
                color: "#FFC23C"
            },
            {
                title: "Resolved",
                count: totalClosedCount,
                percentage: Number(resolvedPercentage),
                color: "#5BB435"
            },
            {
                title: "ReOpened",
                count: totalReopenCount,
                percentage: Number(reopenPercentage),
                color: "#9B0000"
            }
        ]
        if (totalComplaintCount >= 0 && totalInprogressCount >= 0 && totalClosedCount >= 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Data fetch successfully",
                countsArray,
                websiteVisitor: websiteVisitor[0]?.counter ?? 0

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

module.exports = getCount;