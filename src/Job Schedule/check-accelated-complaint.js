const express = require('express');
const adminServices = require("../services/mongodb-services");
const generateDateAfterSomeDays = require('./generate-date-afterdays');

const checkAccelatedComplaints = async () => {
    try {
        console.log("API request time", new Date()?.toLocaleDateString(), new Date()?.toLocaleTimeString())
        //get all new Complaints & check the creation Date is greater than 15 days
        const newComplaints = await adminServices.getNewComplaint();

        const log = {
            userType: "auto-update",
            action: "Escalate",
            comment: "Auto escalated to next level due to action SLA breach for the current level",
            actionDate: new Date(),
            actionBy: {
                userName: "System updated",
                userId: "auto-escalation"
            },
            documentArray: []
        }
        if (newComplaints.length > 0) {
            newComplaints.forEach(async (complaint, index) => {
                const dateAfter15Days = generateDateAfterSomeDays(complaint.creationDate, 15);
                const dateAfter25Days = generateDateAfterSomeDays(complaint.creationDate, 25);
                const dateAfter30Days = generateDateAfterSomeDays(complaint.creationDate, 30);
                const today = new Date();

                if (today >= dateAfter30Days && (["", undefined, null, false].includes(complaint.isComplaintEscalated)) && ((complaint.level === "Nodal Officer") && (complaint.logs.length === 2) && (complaint?.lastAccess?.pop()?.level === "HOD") || (complaint.level === "HOD" && ["", null, undefined, 0].includes(complaint?.lastAccess?.length)))) {
                    //mark complaint as escalated complaint & send notification to Admin
                    const dataToUpdate = {
                        $set: { isComplaintEscalated: true },
                    };

                    const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);

                    //send notification to admin
                    const dataToInsert = {
                        complaintId: complaint.complaintId,
                        departmentName: complaint.departmentName,
                        subDepartmentName: complaint.subDepartmentName,
                        level: complaint.level,
                        isSeen: false,
                        creationDate: new Date()
                    }

                    const saveNotification = await adminServices.addNotification(dataToInsert);
                    return;
                }

                if (today >= dateAfter25Days && ((complaint.level === "Nodal Officer" && (complaint?.lastAccess?.pop()?.level === "Sub HOD") && complaint.logs.length === 1) || (complaint.level === "Sub HOD" && ["", null, undefined, 0].includes(complaint?.lastAccess?.length)))) {
                    //assigned the complaint to higher hierarchy
                    let level = "HOD";
                    const lastAccess = {
                        departmentId: complaint?.departmentId,
                        subDepartmentId: complaint?.subDepartmentId,
                        postId: "",
                        level: level,
                        postName: "",
                        departmentName: complaint?.departmentName,
                        subDepartment: complaint?.subDepartmentName,
                        assignedDate: new Date() ?? "",
                        status: "escalated",
                        assignBy: {
                            userType: "escalated",
                            userName: "auto-escalated",
                            userId: ""
                        }
                    };
                    const dataToUpdate = {
                        $push: {
                            logs: log,
                            lastAccess: lastAccess
                        }
                    };
                    const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);
                    if (isComplaintAssigned && isComplaintAssigned.matchedCount > 0) {
                        console.log("Complaint assigned to", level, index);
                    } else {
                        console.log("Not assigned");
                    }
                    return;
                }

                if (today >= dateAfter15Days && complaint.level === "Nodal Officer" && ["", null, undefined, 0].includes(complaint?.lastAccess?.length)) {
                    //assigned the complaint to higher hierarchy
                    let level = "Sub HOD";
                    const lastAccess = {
                        departmentId: complaint?.departmentId,
                        subDepartmentId: complaint?.subDepartmentId,
                        postId: "",
                        level: level,
                        postName: "",
                        departmentName: complaint?.departmentName,
                        subDepartment: complaint?.subDepartmentName,
                        assignedDate: new Date() ?? "",
                        status: "escalated",
                        assignBy: {
                            userType: "escalated",
                            userName: "auto-escalated",
                            userId: ""
                        }
                    };
                    const dataToUpdate = {
                        $push: {
                            logs: log,
                            lastAccess: lastAccess
                        }
                    };
                    const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);
                    if (isComplaintAssigned && isComplaintAssigned.matchedCount > 0) {
                        console.log("Complaint assigned to", level, index);
                    } else {
                        console.log("Not assigned");
                    }
                    return;
                }


            });
        }


        //get all Inprogress Complaint & check action is taken by nodal officer within 15 day /sub-hod within 10 days/ hod within 5 days
        // const inprogressComplaints = await adminServices.getInProgressComplaint();
        // if (inprogressComplaints.length > 0) {
        //     inprogressComplaints.forEach(async (complaint) => {
        //         const lastActionDate = new Date(complaint.updateDate);
        //         const dateAfter15Days = new Date(new Date().setDate(lastActionDate.getDate() + 15));
        //         const dateAfter5Days = new Date(new Date().setDate(lastActionDate.getDate() + 5));
        //         const dateAfter10Days = new Date(new Date().setDate(lastActionDate.getDate() + 10));
        //         const today = new Date();
        //         if ((today >= dateAfter15Days && complaint.level === "Nodal Officer") && ["", null, undefined, 0].includes(complaint?.lastAccess?.length)) {
        //             //assigned the complaint to higher hierarchy
        //             let level = "Sub HOD";
        //             const lastAccess = {
        //                 departmentId: complaint?.departmentId,
        //                 subDepartmentId: complaint?.subDepartmentId,
        //                 postId: "",
        //                 level: level,
        //                 postName: "",
        //                 departmentName: complaint?.departmentName,
        //                 subDepartment: complaint?.subDepartmentName,
        //                 assignedDate: new Date() ?? "",
        //                 status: "escalated",
        //                 assignBy: {
        //                     userType: "escalated",
        //                     userName: "auto-escalated",
        //                     userId: ""
        //                 }
        //             };
        //             const dataToUpdate = {
        //                 $push: {
        //                     logs: log,
        //                     lastAccess: lastAccess
        //                 }
        //             };
        //             const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);
        //             if (isComplaintAssigned && isComplaintAssigned.matchedCount > 0) {

        //             } else {
        //                 console.log("Not assigned");
        //             }
        //         }

        //         if (today >= dateAfter10Days && complaint.level === "Sub HOD") {
        //             //assigned the complaint to higher hierarchy
        //             let level = "HOD";
        //             const lastAccess = {
        //                 departmentId: complaint?.departmentId,
        //                 subDepartmentId: complaint?.subDepartmentId,
        //                 postId: "",
        //                 level: level,
        //                 postName: "",
        //                 departmentName: complaint?.departmentName,
        //                 subDepartment: complaint?.subDepartmentName,
        //                 assignedDate: new Date() ?? "",
        //                 status: "escalated",
        //                 assignBy: {
        //                     userType: "escalated",
        //                     userName: "auto-escalated",
        //                     userId: ""
        //                 }
        //             };
        //             const dataToUpdate = {
        //                 $push: {
        //                     logs: log,
        //                     lastAccess: lastAccess
        //                 }
        //             };
        //             const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);
        //             if (isComplaintAssigned && isComplaintAssigned.matchedCount > 0) {

        //             } else {
        //                 console.log("Not assigned");
        //             }
        //         }

        //         if (today >= dateAfter5Days && complaint.level === "HOD" && ["", undefined, null, false].includes(complaint.isComplaintEscalated)) {
        //             //mark complaint as escalated complaint & send notification to Admin
        //             const dataToUpdate = {
        //                 $set: { isComplaintEscalated: true },
        //             };

        //             const isComplaintAssigned = await adminServices.assignedToHigherHierarchy(complaint.complaintId, dataToUpdate);

        //             //send notification to admin
        //             const dataToInsert = {
        //                 complaintId: complaint.complaintId,
        //                 departmentName: complaint.departmentName,
        //                 subDepartmentName: complaint.subDepartmentName,
        //                 level: complaint.level,
        //                 isSeen: false
        //             }

        //             const saveNotification = await adminServices.addNotification(dataToInsert);
        //         }


        //     });
        // }
    } catch (error) {
        console.log(error)
    }
}


module.exports = checkAccelatedComplaints;

