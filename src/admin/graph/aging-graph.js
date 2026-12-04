const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');

const getAgingGraphData = express.Router();

getAgingGraphData.post('/get-aging-graph-data', authenticateUserJWT, async (request, response) => {
    try {
        const byFilter = request.body.byFilter ?? "creationDate";

        const currentDate = new Date();
        //get data from 0 to 20 days
        let oldDate = currentDate - 1000 * 60 * 60 * 24 * 20;
        const dateAfter20Day = new Date(oldDate);
        const result = await adminServices.getAgingGraphData(currentDate, dateAfter20Day, byFilter);
        let newComplaint = [];
        let reopenComplaint = [];
        let resolveComplaint = [];
        let inprogressComplaint = [];
        let closedComplaint = [];
        const labels = ["0 - 20 Days", "21 - 40 Days", "41 - 60 Days", "61 - 80 Days", "81 - 100 Days"];

        let statusWiseCountFor1To20 = {
            resolved: 0,
            closed: 0,
            new: 0,
            reassigned: 0,
            reopen: 0
        };

        //make data into format
        result.forEach(element => {
            //set data according to requirement
            if (element._id === "resolved") {
                statusWiseCountFor1To20.resolved = element.numberOfComplaint
            } else if (element._id === "closed") {
                statusWiseCountFor1To20.closed = element.numberOfComplaint
            } else if (element._id === "new") {
                statusWiseCountFor1To20.new = element.numberOfComplaint
            } else if (element._id === "reopen") {
                statusWiseCountFor1To20.reopen = element.numberOfComplaint
            } else if (element._id === "reassigned") {
                statusWiseCountFor1To20.reassigned = element.numberOfComplaint
            } else {

            }
        });


        //get data from 21 to 40 days
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 21;
        const dateAfter21Day = new Date(oldDate);
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 40;
        const dateAfter40Day = new Date(oldDate);
        const dataBet21To40 = await adminServices.getAgingGraphData(dateAfter21Day, dateAfter40Day, byFilter);
        let statusWiseCountFor21To40 = {
            resolved: 0,
            closed: 0,
            new: 0,
            reassigned: 0,
            reopen: 0
        };

        //make data into format
        dataBet21To40.forEach(element => {
            //set data according to requirement
            if (element._id === "resolved") {
                statusWiseCountFor21To40.resolved = element.numberOfComplaint
            } else if (element._id === "closed") {
                statusWiseCountFor21To40.closed = element.numberOfComplaint
            } else if (element._id === "new") {
                statusWiseCountFor21To40.new = element.numberOfComplaint
            } else if (element._id === "reopen") {
                statusWiseCountFor21To40.reopen = element.numberOfComplaint
            } else if (element._id === "reassigned") {
                statusWiseCountFor21To40.reassigned = element.numberOfComplaint
            } else {

            }
        });



        //get data from 41 to 60 days
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 41;
        const dateAfter41Day = new Date(oldDate);
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 60;
        const dateAfter60Day = new Date(oldDate);
        const dataBet41To60 = await adminServices.getAgingGraphData(dateAfter41Day, dateAfter60Day, byFilter);
        let statusWiseCountFor41To60 = {
            resolved: 0,
            closed: 0,
            new: 0,
            reassigned: 0,
            reopen: 0
        };

        //make data into format
        dataBet41To60.forEach(element => {
            //set data according to requirement
            if (element._id === "resolved") {
                statusWiseCountFor41To60.resolved = element.numberOfComplaint
            } else if (element._id === "closed") {
                statusWiseCountFor41To60.closed = element.numberOfComplaint
            } else if (element._id === "new") {
                statusWiseCountFor41To60.new = element.numberOfComplaint
            } else if (element._id === "reopen") {
                statusWiseCountFor41To60.reopen = element.numberOfComplaint
            } else if (element._id === "reassigned") {
                statusWiseCountFor41To60.reassigned = element.numberOfComplaint
            } else {

            }
        });




        //get data from 61 to 80 days
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 61;
        const dateAfter61Day = new Date(oldDate);
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 80;
        const dateAfter80Day = new Date(oldDate);
        const dataBet61To80 = await adminServices.getAgingGraphData(dateAfter61Day, dateAfter80Day, byFilter);
        let statusWiseCountFor61To80 = {
            resolved: 0,
            closed: 0,
            new: 0,
            reassigned: 0,
            reopen: 0
        };

        //make data into format
        dataBet61To80.forEach(element => {
            //set data according to requirement
            if (element._id === "resolved") {
                statusWiseCountFor61To80.resolved = element.numberOfComplaint
            } else if (element._id === "closed") {
                statusWiseCountFor61To80.closed = element.numberOfComplaint
            } else if (element._id === "new") {
                statusWiseCountFor61To80.new = element.numberOfComplaint
            } else if (element._id === "reopen") {
                statusWiseCountFor61To80.reopen = element.numberOfComplaint
            } else if (element._id === "reassigned") {
                statusWiseCountFor61To80.reassigned = element.numberOfComplaint
            } else {

            }
        });



        //get data from 81 to 100 days
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 81;
        const dateAfter81Day = new Date(oldDate);
        oldDate = currentDate - 1000 * 60 * 60 * 24 * 100;
        const dateAfter100Day = new Date(oldDate);
        const dataBet81To100 = await adminServices.getAgingGraphData(dateAfter81Day, dateAfter100Day, byFilter);
        let statusWiseCountFor81To100 = {
            resolved: 0,
            closed: 0,
            new: 0,
            reassigned: 0,
            reopen: 0
        };

        //make data into format
        dataBet81To100.forEach(element => {
            //set data according to requirement
            if (element._id === "resolved") {
                statusWiseCountFor81To100.resolved = element.numberOfComplaint
            } else if (element._id === "closed") {
                statusWiseCountFor81To100.closed = element.numberOfComplaint
            } else if (element._id === "new") {
                statusWiseCountFor81To100.new = element.numberOfComplaint
            } else if (element._id === "reopen") {
                statusWiseCountFor81To100.reopen = element.numberOfComplaint
            } else if (element._id === "reassigned") {
                statusWiseCountFor81To100.reassigned = element.numberOfComplaint
            } else {

            }
        });


        newComplaint.push((statusWiseCountFor1To20.new || ""), (statusWiseCountFor21To40.new || ""), (statusWiseCountFor41To60.new || ""), (statusWiseCountFor61To80.new || ""), (statusWiseCountFor81To100.new || ""));
        reopenComplaint.push((statusWiseCountFor1To20.reopen || ""), (statusWiseCountFor21To40.reopen || ""), (statusWiseCountFor41To60.reopen || ""), (statusWiseCountFor61To80.reopen || ""), (statusWiseCountFor81To100.reopen || ""));
        resolveComplaint.push((statusWiseCountFor1To20.resolved || ""), (statusWiseCountFor21To40.resolved || ""), (statusWiseCountFor41To60.resolved || ""), (statusWiseCountFor61To80.resolved || ""), (statusWiseCountFor81To100.resolved || ""));
        inprogressComplaint.push((statusWiseCountFor1To20.reassigned || ""), (statusWiseCountFor21To40.reassigned || ""), (statusWiseCountFor41To60.reassigned || ""), (statusWiseCountFor61To80.reassigned || ""), (statusWiseCountFor81To100.reassigned || ""));
        closedComplaint.push((statusWiseCountFor1To20.closed || ""), (statusWiseCountFor21To40.closed || ""), (statusWiseCountFor41To60.closed || ""), (statusWiseCountFor61To80.closed || ""), (statusWiseCountFor81To100.closed || ""));

        const graphData = {
            labels,
            newComplaint,
            reopenComplaint,
            resolveComplaint,
            inprogressComplaint,
            closedComplaint,
        }

        //send response to client
        if (graphData) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Data fetch successfully",
                graphData
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to fetch data, Please try again!",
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

module.exports = getAgingGraphData;