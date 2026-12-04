
const express = require('express');
const cors = require("cors");
const dotenv = require("dotenv");
const bodyParser = require("body-parser");
const router = require('./router');
const db = require("./dbconfig");
const schedule = require('node-schedule');
const cluster = require('cluster');
const checkAccelatedComplaints = require("./src/Job Schedule/check-accelated-complaint");


module.exports = async function StartServer() {
    //create express app
    const app = express();
    dotenv.config();
    app.use(bodyParser.json());
    //cors policy
    app.use(cors({ origin: "*" }));

    // middleware that only parses urlencoded bodies and only looks at requests where the Content-Type header matches the type option
    app.use(express.urlencoded({ extended: true }));

    //access headers
    app.use((req, res, next) => {
        res.setHeader("Access-Control-Allow-Origin", "*");
        res.setHeader(
            "Access-Control-Allow-Headers",
            "Origin, X-Requested-With, Content-Type, Accept, Authorization"
        );
        res.setHeader("Access-Control-Allow-Methods", "GET, POST, PATCH, DELETE");

        next();
    });



    app.use('/', router);

    app.get('/', function (req, res) {
        res.json("Vande Mataram Live");
    });


    // middleware to handle multer exception
    app.use(function onError(err, req, res, next) {

        if (err.code === "LIMIT_FILE_SIZE") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "File to large"
            });
            return;
        }
        if (err.code === "ONLY_PDF_ARE_ALLOWED") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "Only pdf are allowed"
            });
            return;
        }

        if (err.code === "ONLY_IMAGE_AND_PDF_ALLOWED") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "Only pdf, png and pdf are allowed"
            });
            return;
        }

        if (err.code === "ONLY_IMAGE_ALLOWED") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "Only Image are allowed"
            });
            return;
        }

        if (err.code === "FILE_SIZE_ZERO") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "File not selected / file size equals to zero "
            });
            return;
        }

        if (err.code === "LIMIT_FILE_COUNT") {
            res.statusCode === 200;
            res.json({
                status: "FAILED",
                message: "To many files selected"
            });
            return;
        }
        next();
    });


    db.connect()
        .then(() => {
            app.listen(process.env.PORT, () => {
                console.log(`server start on ${process.env.PORT}`);
                if (process.env.ENVIRONMENT !== "development") {
                    const workerId = cluster.worker.id;
                    if (workerId === 1) {
                        // Only execute the function in the first worker
                        let rule = new schedule.RecurrenceRule();
                        rule.hour = 1;
                        rule.minute = 0;
                        rule.second = 0;

                        const job = schedule.scheduleJob(rule, function () {
                            checkAccelatedComplaints();
                        });
                    }
                }
            });


        })
        .catch(() => {
            db.close();
            console.log("Database not Connect");
        })

}