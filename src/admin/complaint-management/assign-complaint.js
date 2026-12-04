const express = require('express');
const Joi = require('joi');
const authenticateUserJWT = require('../../authentication/authenticate-jwt');
const adminServices = require('../../services/mongodb-services');
const uploadAttachFile = require('../../multer/upload-attached-raise-complaint-file');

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

const assignComplaint = express.Router();

assignComplaint.post('/assign-complaint', authenticateUserJWT, async (request, response) => {
    try {
        //extract data from request(i.e. token)
        const { userType, userName, userId, departmentName, subDepartmentName, postName, level } = request;


        //extract data from request query
        const isFileAttached = request?.query?.isFileAttached;
        let assignedData

        //check file attached or not. if attached then upload it 
        let documentArray = [];
        if (isFileAttached === "true") {
            const uploadResponse = await runMiddleware(request, response, uploadAttachFile.fields([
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
            assignedData = JSON.parse(request?.body?.assignData);
        } else {
            assignedData = request?.body;
        }


        //destructure data 
        const { complaintId, departmentId, subDepartmentId, assignTo, comment, postId } = assignedData;

        //Check validation
        let validationSchema = Joi.object({
            complaintId: Joi.string().required(),
            departmentId: Joi.string().required(),
            subDepartmentId: Joi.string().required(),
            comment: Joi.string().allow("").optional(),
            assignTo: Joi.string().allow("").optional(),
        });
        const validationResult = await validationSchema.validateAsync({ complaintId, departmentId, subDepartmentId, comment, assignTo });


        if (assignTo === "sameDepartment") {
            let schema = Joi.object({
                postId: Joi.string().required(),
            });
            const validation = await schema.validateAsync({ postId });

        }

        //Check complaint exist or not
        const isComplaintExist = await adminServices.getComplaintById(complaintId);
        if (!isComplaintExist) {
            response.status(200).json({
                status: "FAILED",
                message: `The complaint does not exist. Check Complaint Id`,
            });
            return;
        }

        //we can't assigned closed,resolved complaint , check complaint status
        if (["resolved", "closed", "rejected"].includes(isComplaintExist.departmentStatus.toLowerCase())) {
            response.status(200).json({
                status: "FAILED",
                message: `You can not assigned ${isComplaintExist.departmentStatus} complaint!`,
            });
            return;
        };

        //check department is Exist or not 
        const isDepartmentExist = await adminServices.getDepartmentById(departmentId);
        if (!isDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: `The department does not exist!`,
            });
            return;
        }

        //check department User have access to assign complaint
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

        //check sub department exist or not 
        const isSubDepartmentExist = await adminServices.getSubDepartmentById(subDepartmentId);
        if (!isSubDepartmentExist) {
            response.status(200).json({
                status: "FAILED",
                message: `Sub department does not exist!`,
            });
            return;
        };

        let isPostExist
        if (assignTo === "sameDepartment") {
            //Check post exist or not
            isPostExist = await adminServices.getPostById(postId);
            if (!isPostExist) {
                response.status(200).json({
                    status: "FAILED",
                    message: "Post does not exist!",
                });
                return;
            };
        }


        //object to store details of last access Department
        const lastAccess = {
            departmentId: isComplaintExist?.departmentId,
            subDepartmentId: isComplaintExist?.subDepartmentId,
            postId: isComplaintExist?.postId,
            level: isComplaintExist?.level,
            postName: isComplaintExist?.postName,
            departmentName: isComplaintExist?.departmentName,
            subDepartment: isComplaintExist?.subDepartmentName,
            assignedDate: isComplaintExist?.assignedDate ?? "",
            assignBy: {
                userType,
                userName,
                userId
            }
        };

        //object to track the complaint actions
        let log = {
            userType: userType === "super user" ? "department user" : userType,
            actionDate: new Date(),
            action: "assigned",
            departmentName: departmentName ?? "",
            subDepartmentName: subDepartmentName ?? "",
            postName: postName ?? "",
            level: level ?? "",
            actionBy: {
                userName,
                userId
            },
            comment: comment,
            documentArray
        }

        if (userType === "super user") {
            log.departmentName = isComplaintExist.departmentName;
            log.subDepartmentName = isComplaintExist.subDepartmentName;
            log.postName = isComplaintExist.postName;
            log.level = isComplaintExist.level;
        }

        if (userType === "customer care") {
            log["departmentName"] = departmentName;
            log["subDepartmentName"] = subDepartmentName;
            log["postName"] = postName;
            log["level"] = level;
        }

        let data = {
            departmentId,
            subDepartmentId,
            subDepartmentName: isSubDepartmentExist.subDepartmentName,
            departmentName: isDepartmentExist.departmentName,
            departmentStatus: "reassigned",
            complaintStatus: "reassigned",
            assignedDate: new Date(),
            updateDate: new Date(),
            isComplaintEscalated: false
        }

        if (assignTo === "sameDepartment") {
            data["level"] = isPostExist.level;
            data["postName"] = isPostExist.postName;
            data["postId"] = isPostExist._id.toString();
        } else {
            data["level"] = "Nodal Officer";
            data["postName"] = "";
            data["postId"] = "";

        }
        //object to update in db
        const dataToUpdate = {
            $set: data,
            $push: {
                comment: comment ?? "",
                lastAccess: lastAccess,
                logs: log
            }
        };

        //update complaint details in db & send response to client
        const isComplaintUpdate = await adminServices.assignComplaint(complaintId, dataToUpdate);
        if (isComplaintUpdate?.matchedCount && isComplaintUpdate?.modifiedCount) {
            response.status(200).json({
                status: "SUCCESS",
                message: "Complaint assigned successfully",
            });
            return;
        } else {
            response.status(200).json({
                status: "FAILED",
                message: "Failed to assign a complaint. Please try again!",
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

module.exports = assignComplaint;