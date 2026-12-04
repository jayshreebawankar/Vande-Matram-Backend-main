const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const uploadAttachResolveFile = require('../../multer/upload-attached-resolve-file');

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

const resolveComplaint = express.Router();

resolveComplaint.post('/resolve-complaint', authenticateUserJWT, async (request, response) => {
    try {
        let isFileAttached = request?.query?.isFileAttached;
        let complaintData;

        let documentArray = [];
        //upload attached file
        if (isFileAttached === 'true') {
            const uploadResponse = await runMiddleware(request, response, uploadAttachResolveFile.fields([
                {
                    name: "attachment",
                    maxCount: 5
                }
            ]));
            //check is there any error while uploading error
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
                //get fileUrl of uploaded document
                const document = request.files.attachment; // this is object
                if (document && document.length > 0) {
                    document?.forEach((ele) => {
                        const splitUrlArray = ele.destination.split("/");
                        const filteredUrl = splitUrlArray[splitUrlArray.length - 3] + '/' + splitUrlArray[splitUrlArray.length - 2] + '/' + splitUrlArray[splitUrlArray.length - 1] + ele.filename;

                        documentArray.push({
                            documentName: ele?.originalname.split(".").shift(),
                            attachment: filteredUrl,
                        });
                    });
                }
            }
            complaintData = JSON.parse(request?.body?.complaintData);
        } else {
            complaintData = request?.body;
        }

        //extract data from request(i.e. token)
        const { userType, userName, userId, departmentName, subDepartmentName, postName, level } = request;


        //extract data from request body
        const { complaintId, solution } = complaintData;

        //Check validation
        const validationSchema = Joi.object({
            complaintId: Joi.string().required(),
            solution: Joi.string().required(),
        });
        const validationResult = await validationSchema.validateAsync({ complaintId, solution });

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (!isComplaintExist) {
            response.status(200).json({
                status: "FAILED",
                message: "Complaint not exist",
            });
            return;
        };

        //check department User have access to resolve complaint
        if (userType === "department user") {
            const isUserHaveAccess = await adminServices.getComplaintByIdAndUserAccess(complaintId, request.departmentId, request.subDepartmentId, request.postId, request.level);
            if (!isUserHaveAccess) {
                response.status(200).json({
                    status: "FAILED",
                    message: "You don't have access for this complaint",
                });
                return;
            }
        }


        // check complaint is already mark as resolved or not 
        const isComplaintIsResolved = await adminServices.isComplaintResolved(complaintId);
        if (isComplaintIsResolved) {
            response.status(200).json({
                status: "FAILED",
                message: "The complaint already marks as resolved.",
            });
            return;
        };

        //check not to resolved closed complaint
        const isComplaintIsClosed = await adminServices.isComplaintClosed(complaintId);
        if (isComplaintIsClosed) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't resolve a closed complaint!"
            });
            return;
        };

        // check complaint is rejected or not 
        const isComplaintIsRejected = await adminServices.isComplaintRejected(complaintId);
        if (isComplaintIsRejected) {
            response.status(200).json({
                status: "FAILED",
                message: "You can't resolve a rejected complaint!",
            });
            return;
        };





        //object to track the complaint actions
        let log = {
            userType: userType === "super user" ? "department user" : userType,
            actionDate: new Date(),
            departmentName,
            subDepartmentName,
            postName,
            level,
            action: "resolved",
            actionBy: {
                userName,
                userId
            },
            comment: solution,
            documentArray
        };

        if (userType === "super user") {
            log.departmentName = isComplaintExist.departmentName;
            log.subDepartmentName = isComplaintExist.subDepartmentName;
            log.postName = isComplaintExist.postName;
            log.level = isComplaintExist.level;
        }

        let dataToUpdate = {
            $set: {
                complaintStatus: "resolved",
                departmentStatus: "resolved",
                solution: solution,
                updateDate: new Date(),
                isComplaintEscalated: false
            },
            $push: {
                logs: log,
                comment: solution
            }
        };


        //mark complaint as resolved and send response to client
        const isComplaintResolved = await adminServices.resolvedComplaint(complaintId, dataToUpdate)
        if (isComplaintResolved && isComplaintResolved.matchedCount > 0) {
            response.status(200).json({
                status: "SUCCESS",
                message: `Complaint Mark as resolved Successfully.`,
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: `Failed to mark complaint as resolved!`,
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

module.exports = resolveComplaint;