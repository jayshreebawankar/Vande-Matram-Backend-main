const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const uploadAttachFile = require('../../multer/upload-attached-raise-complaint-file');
const generateUniqueId = require("generate-unique-id");
const axios = require("axios");


//  used for  file upload
function runMiddleware(req, res, fn) {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                return reject(result)
            }
            return resolve(result)
        });
    });
};

const raiseComplaint = express.Router();

raiseComplaint.post('/raise-complaint', authenticateUserJWT, async (request, response) => {

    try {
        let complaintData;
        //extract data from query params
        let isFileAttached = request?.query?.isFileAttached;
        let filteredUrl = "";
        // check attachment attach or not , if attach upload attached file
        if (isFileAttached === 'true') {
            const uploadResponse = await runMiddleware(request, response, uploadAttachFile.single("attachment"));
            if (uploadResponse) {

                if (uploadResponse.code === "LIMIT_FILE_SIZE") {
                    response.status(200).json({
                        status: "FAILED",
                        message: "File to large",
                    });
                    return;
                }
                if (uploadResponse.code === "ONLY_PDF_ARE_ALLOWED") {
                    response.status(200).json({
                        status: "FAILED",
                        message: "Only pdf are allowed"
                    });
                    return;

                }

                if (uploadResponse.code === "ONLY_IMAGE_AND_PDF_ALLOWED") {
                    response.status(200).json({
                        status: "FAILED",
                        message: "Only image and pdf are allowed",
                    });
                    return;
                }

                if (uploadResponse.code === "ONLY_IMAGE_ALLOWED") {
                    response.status(200).json({
                        status: "FAILED",
                        message: "Only Image are allowed"
                    });
                    return;
                }

                if (uploadResponse.code === "FILE_SIZE_ZERO") {
                    response.status(200).json({
                        status: "FAILED",
                        message: "File not selected / file size equals to zero "
                    });
                    return;
                }

                response.status(200).json({
                    status: "FAILED",
                    message: uploadResponse.code,
                });
                return;
            } else {
                let file = request.file;
                if (!!file) {
                    const splitUrlArray = file?.destination.split("/");
                    filteredUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + file?.filename;
                }
            }
            complaintData = JSON.parse(request.body.complaintData);
        } else {
            complaintData = request.body;
        }


        //destructure complaint details from complaint data
        const userPersonalDetails = complaintData.personalDetail;
        const complaintDetails = complaintData.complaintData;


        //Check validation
        const validationSchema = Joi.object().keys({
            firstName: Joi.string().required(),
            lastName: Joi.string().required(),
            email: Joi.string().email().allow("").optional(),
            mobileNumber: Joi.string().length(10).pattern(/^[0-9]+$/).required(),
            district: Joi.string().required(),
            areaType: Joi.string().required(),
            landmark: Joi.string().required(),
            complaintType: Joi.string().required(),
            pinCode: Joi.string().length(6).required(),
            complaintDescription: Joi.string().min(100).required(),
            departmentId: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            postId: Joi.string().required(),
        });

        const validationResult = await validationSchema.validateAsync({
            complaintType: complaintDetails.complaintType,
            firstName: userPersonalDetails?.firstName,
            lastName: userPersonalDetails?.lastName,
            email: userPersonalDetails?.email,
            mobileNumber: String(userPersonalDetails.mobileNumber),
            district: userPersonalDetails.district,
            areaType: userPersonalDetails.areaType,
            landmark: userPersonalDetails.landmark,
            pinCode: String(userPersonalDetails?.pinCode),
            complaintDescription: complaintDetails.complaintDescription,
            departmentId: complaintDetails.departmentId,
            subDepartmentId: complaintDetails.subDepartmentId,
            postId: complaintDetails.postId
        });

        let schema;
        if (userPersonalDetails.areaType === "urban") {
            schema = Joi.object().keys({
                city: Joi.string().required(),

            });
            const validation = await schema.validateAsync({ city: userPersonalDetails.city })
        } else {
            schema = Joi.object().keys({
                gramPanchayat: Joi.string().required(),
                panchayatSamiti: Joi.string().required(),
            });
            const validation = await schema.validateAsync({ gramPanchayat: userPersonalDetails?.gramPanchayat, panchayatSamiti: userPersonalDetails.panchayatSamiti })

        }

        //Check department exist or not
        const isDepartmentExist = await adminServices.getDepartmentById(complaintDetails.departmentId);
        if (!isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Department does not exist. Please change the department.",
            });
            return;
        };

        //Check subDepartment  exist or not
        const isSubDepartmentExist = await adminServices.getSubDepartmentById(complaintDetails.subDepartmentId);
        if (!isSubDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Sub-Department does not exist. Please change the sub-department.",
            });
            return;
        };

        const isPostExist = await adminServices.getPostById(complaintDetails.postId);
        if (!isPostExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Post does not exist. Please change the post.",
            });
            return;
        };


        //generate user id
        const complaintId = generateUniqueId({
            length: 10,
            useLetters: true,
            useNumbers: true,
            excludeSymbols: ['@', "#", "&", "|", "$", ".", ",", "?", "="]
        });





        const personalDetails = {
            ...userPersonalDetails,
            mobileNumber: Number(userPersonalDetails.mobileNumber),
            pinCode: Number(userPersonalDetails?.pinCode),
        }

        //add city or gram Pachayat according to area type
        if (userPersonalDetails.areaType === "urban") {
            personalDetails["city"] = userPersonalDetails.city
        } else {
            personalDetails["gramPanchayat"] = userPersonalDetails.gramPanchayat;
            personalDetails["panchayatSamiti"] = userPersonalDetails.panchayatSamiti;
        }



        const dataToSend = {
            personalDetails,
            complaintType: complaintDetails?.complaintType,
            complaintDescription: complaintDetails?.complaintDescription,
            areaType: complaintDetails.areaType,
            complaintId,
            departmentId: complaintDetails.departmentId,
            departmentName: isDepartmentExist?.departmentName,
            subDepartmentId: complaintDetails.subDepartmentId,
            subDepartmentName: isSubDepartmentExist?.subDepartmentName,
            postId: complaintDetails.postId,
            postName: isPostExist.postName,
            level: isPostExist.level,
            attachment: filteredUrl,
            creationDate: new Date(),
            updateDate: new Date(),
            assignedDate: new Date(),
            complaintStatus: "submitted",
            departmentStatus: "new",
            logs: [],
            comment: [],
            isComplaintEscalated: false
        };

        //add city or gram Pachayat according to area type
        if (complaintDetails?.areaType === "urban") {
            dataToSend["city"] = complaintDetails?.city
        } else {
            dataToSend["gramPanchayat"] = complaintDetails?.gramPanchayat;
            dataToSend["panchayatSamiti"] = complaintDetails?.panchayatSamiti;
        }

        //insert data into db & send response to the client
        const result = await adminServices.raiseComplaint(dataToSend);
        if (result.acknowledged) {

            //integrate SMS api , send otp on user mobile number
            const messageRes = await axios.get(`http://sms.adservs.co.in/vb/apikey.php?apikey=${process.env.SMS_API_KEY}&senderid=${process.env.SMS_SENDERID}&number=${userPersonalDetails.mobileNumber}&message=Welcome%20to%20Vande%20Mataram%20Portal%20Thank%20you%20for%20submitting%20a%20complaint.%20Your%20Complaint%20id%20is%20${complaintId}.%20vandemataramchanda.in%20-AIITS`);

            response.status(200).json({
                status: "SUCCESS",
                message: `Complaint is raised successfully. ComplaintId is ${complaintId}`,
                complaintId: complaintId,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to raise complaint!",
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

module.exports = raiseComplaint;