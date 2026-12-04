const { request } = require("express");
const db = require("../../dbconfig");
const { ObjectId } = require("mongodb");
const limit = Number(process.env.PAGINATION_LIMIT);


const addSuperUserDepartmentFilters = async (users, complaintStatus) => {
    let departmentFilter = [];
    if (["", null, undefined, "all"].includes(complaintStatus)) {
        users?.forEach((userDetails) => {

            if (userDetails.level === "HOD") {
                departmentFilter.push({
                    departmentId: userDetails?.departmentId,
                    subDepartmentId: userDetails?.subDepartmentId
                })
            } else {
                departmentFilter.push(
                    {
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId,
                        postId: userDetails.postId,
                        level: userDetails.level
                    },
                    {
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId,
                        level: userDetails.level
                    }
                )
            }

        });
    } else {
        users?.forEach((userDetails) => {
            if (userDetails.level === "HOD") {
                departmentFilter.push({
                    departmentStatus: complaintStatus,
                    departmentId: userDetails?.departmentId,
                    subDepartmentId: userDetails?.subDepartmentId
                })
            } else {
                departmentFilter.push(
                    {
                        departmentStatus: complaintStatus,
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId,
                        postId: userDetails.postId,
                        level: userDetails.level
                    },
                    {
                        departmentStatus: complaintStatus,
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId,
                        level: userDetails.level
                    }
                )
            }
        });
    }
    return departmentFilter;
}

const adminServices = {
    registration: async (userData) => {
        try {
            const result = await db.get().collection('user').insertOne(userData);
            return result;
        }
        catch (error) {
            throw error;
        }
    },
    searchUserByMobileNo: async (mobileNumber, departmentId, subDepartmentId, level, postId) => {
        try {
            const result = await db.get().collection('user').findOne({ mobileNumber: mobileNumber, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, postId: postId });
            return result;
        } catch (error) {
            throw error;
        }
    },
    findUserByIdAndMobileNumber: async (userId, mobileNumber) => {
        try {
            const result = await db.get().collection('user').findOne({ userId: userId, mobileNumber: mobileNumber });
            return result;
        } catch {
            throw error;
        }
    },
    login: async (userData) => {
        try {
            const result = await db.get().collection('user').findOne({ userData });
            return result;
        } catch (error) {
            throw error;
        }
    },
    findUserById: async (userId) => {
        try {
            const result = await db.get().collection('user').findOne({ userId: userId })
            return result;
        } catch (error) {
            throw error;
        }
    },
    getUserByMobileNo: async (mobileNumber) => {
        try {
            const result = await db.get().collection('user').findOne({ mobileNumber: mobileNumber })
            return result;
        } catch (error) {
            throw error;
        }
    },
    updatePassword: async (userId, dataToUpdate) => {
        try {
            const result = await db.get().collection('user').updateOne({ userId: userId }, { $set: dataToUpdate });
            return result;
        } catch (error) {
            throw error;
        }
    },
    //department management
    searchDepartment: async (departmentName, location) => {
        try {
            const result = await db.get().collection('department').findOne({ departmentName: departmentName, location: { "$regex": location, "$options": "i" } });
            return result;
        } catch (error) {
            throw error;
        }
    },
    createDepartment: async (dataToSend) => {
        try {
            const result = await db.get().collection('department').insertOne(dataToSend);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getAllDepartment: async () => {
        try {
            const result = await db.get().collection('department').find({}).sort({ creationDate: -1 }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentById: async (departmentId) => {
        try {
            const result = await db.get().collection('department').findOne({ _id: ObjectId(departmentId) });
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateDepartment: async (departmentId, dataToUpdate) => {
        try {
            const result = await db.get().collection('department').updateOne({ _id: ObjectId(departmentId) }, { $set: dataToUpdate });
            return result;
        } catch (error) {
            throw error;
        }
    },
    //subDepartment management
    searchSubDepartment: async (subDepartmentName, departmentId, location) => {
        try {
            const result = await db.get().collection('subdepartment').findOne({ subDepartmentName: { "$regex": subDepartmentName, "$options": "i" }, location: { "$regex": location, "$options": "i" }, departmentId: departmentId });
            return result;
        } catch (error) {
            throw error;
        }
    },
    createSubDepartment: async (dataToSend) => {
        try {
            const result = await db.get().collection('subdepartment').insertOne(dataToSend);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getAllSubDepartment: async (page) => {
        try {
            const totalDocuments = await db.get().collection('subdepartment').countDocuments({});
            const result = await db.get().collection('subdepartment').find({}).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                subDepartments: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentBySearch: async (searchString, page = 1) => {
        try {
            const totalDocuments = await db.get().collection('subdepartment').countDocuments({
                $or: [
                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                    { location: { "$regex": searchString, "$options": "i" } },
                    { departmentName: { "$regex": searchString, "$options": "i" } },
                ]
            });
            const result = await db.get().collection('subdepartment').find({
                $or: [
                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                    { location: { "$regex": searchString, "$options": "i" } },
                    { departmentName: { "$regex": searchString, "$options": "i" } },
                ]
            }).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                subDepartments: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentById: async (subDepartmentId) => {
        try {
            const result = await db.get().collection('subdepartment').findOne({ _id: ObjectId(subDepartmentId) });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentBySubdepartment: async (departmentId) => {
        try {
            const result = await db.get().collection('subdepartment').find({ departmentId: departmentId }).sort({ creationDate: -1 }).toArray()
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateSubDepartment: async (subDepartmentId, dataToUpdate) => {
        try {
            const result = await db.get().collection('subdepartment').updateOne({ _id: ObjectId(subDepartmentId) }, { $set: dataToUpdate });
            return result;
        } catch (error) {
            throw error;
        }
    },
    //Post management 
    getPostByName: async (postName, departmentId, subDepartmentId, level) => {
        try {
            const result = await db.get().collection('postmanagement').findOne({ postName: { "$regex": postName, "$options": "i" }, departmentId: departmentId, subDepartmentId, level });
            return result;
        } catch (error) {
            throw error;
        }
    },
    createPost: async (dataToSend) => {
        try {
            const result = await db.get().collection('postmanagement').insertOne(dataToSend);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getAllPost: async (page) => {
        try {
            const totalDocuments = await db.get().collection('postmanagement').countDocuments({});
            const result = await db.get().collection('postmanagement').find({}).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                posts: result
            };
        } catch (error) {
            throw error;
        }
    },
    getPost: async (subDepartmentName, departmentName) => {
        try {
            const result = await db.get().collection("postmanagement").find({ subDepartmentName: subDepartmentName, departmentName: departmentName, level: "Nodal Officer" }).toArray()
            return result;
        } catch (error) {
            throw error
        }
    },
    getPostBySearch: async (searchString, page) => {
        try {
            const totalDocuments = await db.get().collection('postmanagement').countDocuments({
                $or: [
                    { departmentName: { "$regex": searchString, "$options": "i" } },
                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                    { level: { "$regex": searchString, "$options": "i" } },
                    { postName: { "$regex": searchString, "$options": "i" } },
                ]
            });
            const result = await db.get().collection('postmanagement').find({
                $or: [
                    { departmentName: { "$regex": searchString, "$options": "i" } },
                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                    { level: { "$regex": searchString, "$options": "i" } },
                    { postName: { "$regex": searchString, "$options": "i" } },
                ]
            }).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                posts: result
            };
        } catch (error) {
            throw error;
        }
    },
    getPostById: async (postId) => {
        try {
            const result = await db.get().collection('postmanagement').findOne({ _id: ObjectId(postId) });
            return result;
        } catch (error) {
            throw error;
        }
    },
    updatePost: async (postId, dataToUpdate) => {
        try {
            const result = await db.get().collection('postmanagement').updateOne({ _id: ObjectId(postId) }, { $set: dataToUpdate });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getSubdepartmentByPost: async (subDepartmentId) => {
        try {
            const result = await db.get().collection('postmanagement').find({ subDepartmentId: subDepartmentId }).sort({ creationDate: -1 }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    //User management
    createUser: async (dataToSend) => {
        try {
            const result = await db.get().collection('user').insertOne(dataToSend);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getAllUsers: async () => {
        try {
            const result = await db.get().collection('user').find({ userType: { $not: { $eq: "admin" } } }).sort({ creationDate: -1 }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getUserByDepartmentAndSubDepartment: async (departmentId, subDepartmentId, postId) => {
        try {
            const result = await db.get().collection('user').find({ departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId }).sort({ creationDate: -1 }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getUsers: async (page) => {
        try {
            const totalDocuments = await db.get().collection('user').countDocuments({ userType: { $not: { $eq: "admin" } }, userType: { $not: { $eq: "super user" } } });
            const result = await db.get().collection('user').find({ userType: { $not: { $eq: "admin" } }, userType: { $not: { $eq: "super user" } } }).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                users: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSuperUsers: async (page) => {
        try {
            const totalDocuments = await db.get().collection('user').countDocuments({ userType: "super user" });
            const result = await db.get().collection('user').find({ userType: "super user" }).sort({ creationDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                users: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSuperUserByMobileNo: async (mobileNumber) => {
        try {
            const result = await db.get().collection('user').findOne({ userType: "super user", mobileNumber: mobileNumber })
            return result
        } catch (error) {
            throw error;
        }
    },
    getUserBySearch: async (searchString, page = 1) => {
        try {
            const totalDocuments = await db.get().collection('user').aggregate([
                {
                    '$addFields': {
                        'mobile': {
                            '$toString': {
                                '$toLong': '$mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        userType: { $not: { $eq: "admin" } },
                        userType: { $not: { $eq: "super user" } },
                        $or: [
                            { userName: { "$regex": searchString, "$options": "i" } },
                            { userId: { "$regex": searchString, "$options": "i" } },
                            { userType: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { postName: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            {
                                'mobile': {
                                    '$regex': searchString
                                }
                            }
                        ]


                    }
                }
            ]).toArray();
            const result = await db.get().collection('user').aggregate([
                {
                    '$addFields': {
                        'mobile': {
                            '$toString': {
                                '$toLong': '$mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        userType: {
                            $not: { $eq: "admin" }
                        },
                        userType: {
                            $not: { $eq: "super user" }
                        },
                        $or: [
                            { userName: { "$regex": searchString, "$options": "i" } },
                            { userId: { "$regex": searchString, "$options": "i" } },
                            { userType: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { postName: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            {
                                'mobile': {
                                    '$regex': searchString
                                }
                            }
                        ]


                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();

            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                users: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSuperUserBySearch: async (searchString, page = 1) => {
        try {
            let aggregationFilter = [
                {
                    '$addFields': {
                        'mobile': {
                            '$toString': {
                                '$toLong': '$mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        userType: "super user",
                        $or: [
                            { userName: { "$regex": searchString, "$options": "i" } },
                            { userId: { "$regex": searchString, "$options": "i" } },
                            { userType: { "$regex": searchString, "$options": "i" } },
                            {
                                'mobile': {
                                    '$regex': searchString
                                }
                            }
                        ]


                    }
                }
            ]
            const totalDocuments = await db.get().collection('user').aggregate(aggregationFilter).toArray();
            aggregationFilter.push({ $skip: (page - 1) * limit },
                { $limit: limit })
            const result = await db.get().collection('user').aggregate(aggregationFilter).sort({ creationDate: -1 }).toArray();

            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                users: result
            };
        } catch (error) {
            throw error;
        }
    },
    getUserById: async (userId) => {
        try {
            const result = await db.get().collection('user').findOne({ userId: userId });
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateUser: async (userId, dataToUpdate) => {
        try {
            const result = await db.get().collection('user').updateOne({ userId: userId }, { $set: dataToUpdate });
            return result;
        } catch (error) {
            throw error;
        }
    },
    //Complaint Management
    getComplaintByMobileNo: async (mobileNumber) => {
        try {
            const result = await db.get().collection('complaint').find({ "personalDetails.mobileNumber": mobileNumber }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    raiseComplaint: async (dataToSend) => {
        try {
            const result = await db.get().collection('complaint').insertOne(dataToSend);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getComplaintById: async (complaintId) => {
        try {
            const result = await db.get().collection('complaint').findOne({ complaintId: complaintId });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaint: async (complaintStatus, startDate, endDate, page) => {
        try {
            let result = [];
            let totalDocuments = 0;
            if (complaintStatus === "all") {
                let matchFilter = {}
                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const tillDate = new Date(endDate);
                    const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                    matchFilter = {
                        updateDate: { $gte: fromDate, $lte: toDate },
                    }
                }
                totalDocuments = await db.get().collection('complaint').countDocuments(matchFilter);
                result = await db.get().collection('complaint').find(matchFilter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            } else {
                let matchFilter = {
                    departmentStatus: complaintStatus
                }
                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const tillDate = new Date(endDate);
                    const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                    matchFilter = {
                        updateDate: { $gte: fromDate, $lte: toDate },
                        departmentStatus: complaintStatus
                    }
                }
                totalDocuments = await db.get().collection('complaint').countDocuments(matchFilter);
                result = await db.get().collection('complaint').find(matchFilter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            }
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintBySearch: async (complaintStatus, startDate, endDate, searchString, page) => {
        try {
            let result = [];
            let totalDocuments = [];
            if (complaintStatus === "all") {
                totalDocuments = await db.get().collection('complaint').aggregate([
                    {
                        '$addFields': {
                            'mobileNumber': {
                                '$toString': {
                                    '$toLong': '$personalDetails.mobileNumber'
                                }
                            }
                        }
                    },
                    {
                        '$match': {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]

                        }
                    }
                ]).toArray();

                result = await db.get().collection('complaint').aggregate([
                    {
                        '$addFields': {
                            'mobileNumber': {
                                '$toString': {
                                    '$toLong': '$personalDetails.mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]

                        }
                    },
                    { $skip: (page - 1) * limit },
                    { $limit: limit }
                ]).sort({ updateDate: -1 }).toArray();
            } else {

                let matchFilter = {
                    departmentStatus: complaintStatus
                }
                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const toDate = new Date(endDate);
                    matchFilter = {
                        updateDate: { $gte: fromDate, $lte: toDate },
                        departmentStatus: complaintStatus
                    }
                }

                totalDocuments = await db.get().collection('complaint').aggregate([
                    {
                        '$addFields': {
                            'mobileNumber': {
                                '$toString': {
                                    '$toLong': '$personalDetails.mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $and: [matchFilter, {
                                $or: [
                                    { complaintId: { "$regex": searchString, "$options": "i" } },
                                    { departmentName: { "$regex": searchString, "$options": "i" } },
                                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                    { complaintType: { "$regex": searchString, "$options": "i" } },
                                    { level: { "$regex": searchString, "$options": "i" } },
                                    { postName: { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                    {
                                        'mobileNumber': {
                                            '$regex': searchString
                                        }
                                    }
                                ]
                            }]

                        }
                    }
                ]).toArray();
                result = await db.get().collection('complaint').aggregate([
                    {
                        '$addFields': {
                            'mobileNumber': {
                                '$toString': {
                                    '$toLong': '$personalDetails.mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $and: [matchFilter, {
                                $or: [
                                    { complaintId: { "$regex": searchString, "$options": "i" } },
                                    { departmentName: { "$regex": searchString, "$options": "i" } },
                                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                    { complaintType: { "$regex": searchString, "$options": "i" } },
                                    { level: { "$regex": searchString, "$options": "i" } },
                                    { postName: { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                    {
                                        'mobileNumber': {
                                            '$regex': searchString
                                        }
                                    }
                                ]
                            }]

                        }
                    },
                    { $skip: (page - 1) * limit },
                    { $limit: limit }
                ]).sort({ updateDate: -1 }).toArray();

            }
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countStatusWiseComplaintToExport: async (complaintStatus, startDate, endDate) => {
        try {
            let result = [];
            if (complaintStatus === "all") {
                result = await db.get().collection('complaint').countDocuments({});
            } else {
                let matchFilter = {
                    departmentStatus: complaintStatus
                }
                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const toDate = new Date(endDate);
                    matchFilter = {
                        updateDate: { $gte: fromDate, $lte: toDate },
                        departmentStatus: complaintStatus
                    }
                }
                result = await db.get().collection('complaint').countDocuments(matchFilter);
            }
            return result;
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintToExport: async (isExport, filterBy, departmentId, subDepartmentId, complaintStatus, startDate, endDate, page) => {
        try {
            let filter = {};
            if (complaintStatus === "all") {
                filter["departmentStatus"] = { $not: { $eq: "rejected" } }
            } else {
                filter["departmentStatus"] = complaintStatus;
            }

            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            }

            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getComplaintByIdAndUserAccess: async (complaintId, departmentId, subDepartmentId, postId, level) => {
        const filter = {
            $or: [{ complaintId: complaintId, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level }, { complaintId: complaintId, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }]
        }
        const result = await db.get().collection('complaint').findOne(filter);
        return result;
    },
    fetchComplaintByDepartmentStatus: async (complaintStatus, departmentId, level, postId, subDepartmentId, page, startDate, endDate,) => {
        try {
            let result = [];
            let totalDocuments = 0;
            let filter = {};
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    filter["departmentStatus"] = { $not: { $eq: "rejected" } };
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const tillDate = new Date(endDate);
                    const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                    filter.updateDate = { $gte: fromDate, $lte: toDate }
                }
                totalDocuments = await db.get().collection('complaint').countDocuments(filter);
                result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            } else {
                if (level === "HOD") {
                    filter["departmentStatus"] = complaintStatus;
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }

                if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                    const fromDate = new Date(startDate);
                    const tillDate = new Date(endDate);
                    const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                    filter.updateDate = { $gte: fromDate, $lte: toDate }
                }
                totalDocuments = await db.get().collection('complaint').countDocuments(filter);
                result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            }
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    fetchComplaintByDepartmentStatusForSuperUser: async (complaintStatus, users, page, startDate, endDate,) => {
        try {
            const departmentFilter = [];
            if (complaintStatus === "all") {
                users.forEach(userDetails => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: { $not: { $eq: "rejected" } },
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push({
                            departmentStatus: { $not: { $eq: "rejected" } },
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails?.level
                        },
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails?.postId,
                                level: userDetails?.level
                            }
                        )
                    }

                })
            } else {
                users.forEach(userDetails => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push({
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails?.level
                        },
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails?.postId,
                                level: userDetails?.level
                            }
                        )
                    }
                })
            }

            let filter = {
                $or: departmentFilter
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }

            const totalDocuments = await db.get().collection('complaint').countDocuments(filter);
            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();

            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    fetchComplaintByDepartmentStatusBySearch: async (complaintStatus, departmentId, level, postId, subDepartmentId, searchString, page) => {
        try {
            let totalDocuments = 0;
            let departmentFilter = {};
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    departmentFilter["departmentStatus"] = { $not: { $eq: "rejected" } }
                    departmentFilter["departmentId"] = departmentId;
                    departmentFilter["subDepartmentId"] = subDepartmentId
                } else {
                    departmentFilter["$or"] = [
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    departmentFilter["departmentStatus"] = complaintStatus;
                    departmentFilter["departmentId"] = departmentId;
                    departmentFilter["subDepartmentId"] = subDepartmentId
                } else {
                    departmentFilter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            }

            const aggregationFilter = [
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                },
                {
                    '$match': {
                        $and: [departmentFilter,
                            {
                                $or: [
                                    { complaintId: { "$regex": searchString, "$options": "i" } },
                                    { departmentName: { "$regex": searchString, "$options": "i" } },
                                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                    { complaintType: { "$regex": searchString, "$options": "i" } },
                                    { level: { "$regex": searchString, "$options": "i" } },
                                    { postName: { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                    {
                                        'mobileNumber': {
                                            '$regex': searchString
                                        }
                                    }
                                ]
                            }
                        ]
                    }
                }
            ]

            totalDocuments = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            aggregationFilter.push({ $skip: (page - 1) * limit }, { $limit: limit });
            const result = await db.get().collection('complaint').aggregate(aggregationFilter).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    fetchComplaintByDepartmentStatusBySearchForSuperUser: async (complaintStatus, users, searchString, page) => {
        try {
            const departmentFilter = [];
            if (complaintStatus === "all") {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: { $not: { $eq: "rejected" } },
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
            } else {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
            }

            const searchFilters = [
                { complaintId: { "$regex": searchString, "$options": "i" } },
                { departmentName: { "$regex": searchString, "$options": "i" } },
                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                { complaintType: { "$regex": searchString, "$options": "i" } },
                { level: { "$regex": searchString, "$options": "i" } },
                { postName: { "$regex": searchString, "$options": "i" } },
                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.firstName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.lastName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                {
                    'mobileNumber': {
                        '$regex': searchString
                    }
                }
            ]

            const aggregationFilter = [
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [{
                            $or: departmentFilter
                        }, {
                            $or: searchFilters
                        }]

                    }
                },
            ]

            const totalDocuments = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            aggregationFilter.push({ $skip: (page - 1) * limit }, { $limit: limit });
            const result = await db.get().collection('complaint').aggregate(aggregationFilter).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countComplaintByDepartmentStatusToExport: async (complaintStatus, departmentId, level, postId, subDepartmentId) => {
        try {
            let filter = {};
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    filter["departmentStatus"] = { $not: { $eq: "rejected" } };
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    filter["departmentStatus"] = complaintStatus;
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            }
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    countComplaintByDepartmentStatusToExportForSuperUser: async (complaintStatus, users) => {
        try {
            let result = [];
            const departmentFilter = [];
            if (complaintStatus === "all") {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: { $not: { $eq: "rejected" } },
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
                const filter = {
                    "$or": departmentFilter,
                }
                result = await db.get().collection('complaint').countDocuments(filter);
            } else {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
                const filter = {
                    "$or": departmentFilter
                }
                result = await db.get().collection('complaint').countDocuments(filter);
            }
            return result;
        } catch (error) {
            throw error;
        }
    },
    fetchComplaintByDepartmentStatusToExport: async (complaintStatus, departmentId, level, postId, subDepartmentId, page) => {
        try {
            let filter = {}
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    filter["departmentStatus"] = { $not: { $eq: "rejected" } };
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: { $not: { $eq: "rejected" } }, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    filter["departmentStatus"] = complaintStatus;
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            }
            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    fetchComplaintByDepartmentStatusToExportForSuperUser: async (complaintStatus, users, page) => {
        try {
            let result = [];
            const departmentFilter = [];
            if (complaintStatus === "all") {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: { $not: { $eq: "rejected" } },
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
                const filter = {
                    "$or": departmentFilter
                }
                result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            } else {
                users.forEach((userDetails) => {
                    if (userDetails.level === "HOD") {
                        departmentFilter.push({
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId
                        })
                    } else {
                        departmentFilter.push(
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                postId: userDetails.postId,
                                level: userDetails.level
                            },
                            {
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId,
                                level: userDetails.level
                            }
                        )
                    }
                })
                const filter = {
                    "$or": departmentFilter
                }
                result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            }
            return result;
        } catch (error) {
            throw error;
        }
    },
    resolvedComplaint: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;
        }
    },
    markComplaintAsRejectComplaint: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;
        }
    },
    isComplaintResolved: async (complaintId) => {
        try {
            const result = await db.get().collection('complaint').findOne({ complaintId: complaintId, departmentStatus: "resolved" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    isComplaintRejected: async (complaintId) => {
        try {
            const result = await db.get().collection('complaint').findOne({ complaintId: complaintId, departmentStatus: "rejected" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    isComplaintClosed: async (complaintId) => {
        try {
            const result = await db.get().collection('complaint').findOne({ complaintId: complaintId, departmentStatus: "closed" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    colseComplaint: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;
        }
    },
    isComplaintReopen: async (complaintId) => {
        try {
            const result = await db.get().collection('complaint').findOne({ complaintId: complaintId, departmentStatus: "reopen" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    reopenComplaint: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getNewAndReopenComplaint: async (departmentId, subDepartmentId, postId, level, page) => {
        try {
            let orFilter = [
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "new" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "new" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reopen" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reopen" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reassigned" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reassigned" },
            ]

            //if level of user is hod or sub hod then add filter for escalated complaint
            if (level != "Nodal Officer") {
                orFilter.push({
                    '$expr': {
                        '$switch': {
                            'branches': [
                                {
                                    'case': {
                                        '$gte': [
                                            {
                                                '$size': {
                                                    '$ifNull': [
                                                        '$lastAccess', []
                                                    ]
                                                }
                                            }, 2
                                        ]
                                    },
                                    'then': {
                                        '$or': [
                                            {
                                                '$and': [
                                                    {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.departmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, departmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.subDepartmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, subDepartmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.level', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, level
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.status', []
                                                                        ]
                                                                    }, 1
                                                                ]
                                                            }, 'escalated'
                                                        ]
                                                    }
                                                ]
                                            }, {
                                                '$and': [
                                                    {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.departmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, departmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.subDepartmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, subDepartmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.level', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, level
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.status', []
                                                                        ]
                                                                    }, 2
                                                                ]
                                                            }, 'escalated'
                                                        ]
                                                    }
                                                ]
                                            }
                                        ]
                                    }
                                }, {
                                    'case': {
                                        '$eq': [
                                            {
                                                '$size': {
                                                    '$ifNull': [
                                                        '$lastAccess', []
                                                    ]
                                                }
                                            }, 1
                                        ]
                                    },
                                    'then': {
                                        "$and": [
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.departmentId', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, departmentId
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.subDepartmentId', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, subDepartmentId
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.level', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, level
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.status', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, 'escalated'
                                                ]
                                            },
                                        ]
                                    }
                                }
                            ],
                            'default': false
                        }
                    }
                })
            }
            const filter = [
                {
                    '$match': {
                        '$or': orFilter
                    }
                }
            ]

            const totalDocuments = await db.get().collection('complaint').aggregate(filter).toArray();
            filter.push(
                {
                    '$sort': {
                        'updateDate': -1
                    },
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            );
            const result = await db.get().collection('complaint').aggregate(filter).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSuperUserDepartmentComplaint: async (user, page) => {
        try {
            let matchFilter = [];
            user?.forEach((userDetails) => {
                matchFilter.push(
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reassigned" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reassigned" }
                )
                //if level of user is hod or sub hod then add filter for escalated complaint
                if (userDetails.level != "Nodal Officer") {
                    matchFilter.push({
                        '$expr': {
                            '$switch': {
                                'branches': [
                                    {
                                        'case': {
                                            '$gte': [
                                                {
                                                    '$size': {
                                                        '$ifNull': [
                                                            '$lastAccess', []
                                                        ]
                                                    }
                                                }, 2
                                            ]
                                        },
                                        'then': {
                                            '$or': [
                                                {
                                                    '$and': [
                                                        {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.departmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.departmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.subDepartmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.subDepartmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.level', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.level
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.status', []
                                                                            ]
                                                                        }, 1
                                                                    ]
                                                                }, 'escalated'
                                                            ]
                                                        }
                                                    ]
                                                }, {
                                                    '$and': [
                                                        {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.departmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.departmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.subDepartmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.subDepartmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.level', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.level
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.status', []
                                                                            ]
                                                                        }, 2
                                                                    ]
                                                                }, 'escalated'
                                                            ]
                                                        }
                                                    ]
                                                }
                                            ]
                                        }
                                    }, {
                                        'case': {
                                            '$eq': [
                                                {
                                                    '$size': {
                                                        '$ifNull': [
                                                            '$lastAccess', []
                                                        ]
                                                    }
                                                }, 1
                                            ]
                                        },
                                        'then': {
                                            "$and": [
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.departmentId', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.departmentId
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.subDepartmentId', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.subDepartmentId
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.level', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.level
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.status', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, 'escalated'
                                                    ]
                                                },
                                            ]
                                        }
                                    }
                                ],
                                'default': false
                            }
                        }
                    })
                }
            })
            const totalDocuments = await db.get().collection('complaint').countDocuments({ $or: matchFilter });
            const result = await db.get().collection('complaint').find({ $or: matchFilter }).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getNewAndReopenComplaintBySearch: async (departmentId, subDepartmentId, postId, level, searchString, page) => {
        try {
            let orFilter = [
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "new" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "new" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reopen" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reopen" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reassigned" },
                { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reassigned" }
            ];

            //if level of user is hod or sub hod then add filter for escalated complaint
            if (level != "Nodal Officer") {
                orFilter.push({
                    '$expr': {
                        '$switch': {
                            'branches': [
                                {
                                    'case': {
                                        '$gte': [
                                            {
                                                '$size': {
                                                    '$ifNull': [
                                                        '$lastAccess', []
                                                    ]
                                                }
                                            }, 2
                                        ]
                                    },
                                    'then': {
                                        '$or': [
                                            {
                                                '$and': [
                                                    {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.departmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, departmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.subDepartmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, subDepartmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.level', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 1
                                                                        ]
                                                                    }
                                                                ]
                                                            }, level
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.status', []
                                                                        ]
                                                                    }, 1
                                                                ]
                                                            }, 'escalated'
                                                        ]
                                                    }
                                                ]
                                            }, {
                                                '$and': [
                                                    {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.departmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, departmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.subDepartmentId', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, subDepartmentId
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.level', []
                                                                        ]
                                                                    }, {
                                                                        '$subtract': [
                                                                            {
                                                                                '$size': {
                                                                                    '$ifNull': [
                                                                                        '$lastAccess', []
                                                                                    ]
                                                                                }
                                                                            }, 2
                                                                        ]
                                                                    }
                                                                ]
                                                            }, level
                                                        ]
                                                    }, {
                                                        '$eq': [
                                                            {
                                                                '$arrayElemAt': [
                                                                    {
                                                                        '$ifNull': [
                                                                            '$lastAccess.status', []
                                                                        ]
                                                                    }, 2
                                                                ]
                                                            }, 'escalated'
                                                        ]
                                                    }
                                                ]
                                            }
                                        ]
                                    }
                                }, {
                                    'case': {
                                        '$eq': [
                                            {
                                                '$size': {
                                                    '$ifNull': [
                                                        '$lastAccess', []
                                                    ]
                                                }
                                            }, 1
                                        ]
                                    },
                                    'then': {
                                        "$and": [
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.departmentId', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, departmentId
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.subDepartmentId', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, subDepartmentId
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.level', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, level
                                                ]
                                            },
                                            {
                                                '$eq': [
                                                    {
                                                        '$arrayElemAt': [
                                                            {
                                                                '$ifNull': [
                                                                    '$lastAccess.status', []
                                                                ]
                                                            }, 0
                                                        ]
                                                    }, 'escalated'
                                                ]
                                            },
                                        ]
                                    }
                                }
                            ],
                            'default': false
                        }
                    }
                })
            }
            let matchFilter = {
                $or: orFilter
            }
            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                }
            ]).toArray();
            result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSuperUserNewAndReopenComplaintBySearch: async (users, searchString, page) => {
        try {

            let departmentFilter = [];

            users?.forEach((userDetails) => {
                departmentFilter.push(
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reassigned" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reassigned" }
                )
                //if level of user is hod or sub hod then add filter for escalated complaint
                if (userDetails.level != "Nodal Officer") {
                    departmentFilter.push({
                        '$expr': {
                            '$switch': {
                                'branches': [
                                    {
                                        'case': {
                                            '$gte': [
                                                {
                                                    '$size': {
                                                        '$ifNull': [
                                                            '$lastAccess', []
                                                        ]
                                                    }
                                                }, 2
                                            ]
                                        },
                                        'then': {
                                            '$or': [
                                                {
                                                    '$and': [
                                                        {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.departmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.departmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.subDepartmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.subDepartmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.level', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 1
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.level
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.status', []
                                                                            ]
                                                                        }, 1
                                                                    ]
                                                                }, 'escalated'
                                                            ]
                                                        }
                                                    ]
                                                }, {
                                                    '$and': [
                                                        {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.departmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.departmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.subDepartmentId', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.subDepartmentId
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.level', []
                                                                            ]
                                                                        }, {
                                                                            '$subtract': [
                                                                                {
                                                                                    '$size': {
                                                                                        '$ifNull': [
                                                                                            '$lastAccess', []
                                                                                        ]
                                                                                    }
                                                                                }, 2
                                                                            ]
                                                                        }
                                                                    ]
                                                                }, userDetails.level
                                                            ]
                                                        }, {
                                                            '$eq': [
                                                                {
                                                                    '$arrayElemAt': [
                                                                        {
                                                                            '$ifNull': [
                                                                                '$lastAccess.status', []
                                                                            ]
                                                                        }, 2
                                                                    ]
                                                                }, 'escalated'
                                                            ]
                                                        }
                                                    ]
                                                }
                                            ]
                                        }
                                    }, {
                                        'case': {
                                            '$eq': [
                                                {
                                                    '$size': {
                                                        '$ifNull': [
                                                            '$lastAccess', []
                                                        ]
                                                    }
                                                }, 1
                                            ]
                                        },
                                        'then': {
                                            "$and": [
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.departmentId', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.departmentId
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.subDepartmentId', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.subDepartmentId
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.level', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, userDetails.level
                                                    ]
                                                },
                                                {
                                                    '$eq': [
                                                        {
                                                            '$arrayElemAt': [
                                                                {
                                                                    '$ifNull': [
                                                                        '$lastAccess.status', []
                                                                    ]
                                                                }, 0
                                                            ]
                                                        }, 'escalated'
                                                    ]
                                                },
                                            ]
                                        }
                                    }
                                ],
                                'default': false
                            }
                        }
                    })
                }
            })

            const searchFilters = [
                { complaintId: { "$regex": searchString, "$options": "i" } },
                { departmentName: { "$regex": searchString, "$options": "i" } },
                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                { complaintType: { "$regex": searchString, "$options": "i" } },
                { level: { "$regex": searchString, "$options": "i" } },
                { postName: { "$regex": searchString, "$options": "i" } },
                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.firstName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.lastName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                {
                    'mobileNumber': {
                        '$regex': searchString
                    }
                }
            ]

            const aggregationFilter = [
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [{
                            $or: departmentFilter
                        }, {
                            $or: searchFilters
                        }]

                    }
                },
            ]

            totalDocuments = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            //push the limit & skip in aggregationFilter array
            aggregationFilter.push({ $skip: (page - 1) * limit }, { $limit: limit })
            result = await db.get().collection('complaint').aggregate(aggregationFilter).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countNewAndReopenComplaintToExport: async (departmentId, subDepartmentId, postId, level) => {
        try {
            const result = await db.get().collection('complaint').countDocuments({
                $or: [
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reopen" }, { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reopen" }, { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reassigned" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reassigned" }]
            });
            return result
        } catch (error) {
            throw error;
        }
    },
    getNewAndReopenComplaintToExport: async (departmentId, subDepartmentId, postId, level, page) => {
        try {
            const result = await db.get().collection('complaint').find({
                $or: [
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reopen" }, { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reopen" }, { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reassigned" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reassigned" }]
            }).limit(25000).skip((page - 1) * 25000).toArray();
            return result
        } catch (error) {
            throw error;
        }
    },
    getAllResolvedComplaint: async (page) => {
        try {
            const totalDocuments = await db.get().collection('complaint').countDocuments({ departmentStatus: "resolved" })
            const result = await db.get().collection('complaint').find({ departmentStatus: "resolved" }).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    searchResolvedComplaint: async (searchString, page = 1) => {
        try {
            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$match': {
                        departmentStatus: "resolved"
                    }
                },
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {

                        $or: [
                            { complaintId: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { complaintType: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            { postName: { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                            {
                                'mobileNumber': {
                                    '$regex': searchString
                                }
                            }
                        ]


                    }
                }
            ]).toArray();
            result = await db.get().collection('complaint').aggregate([
                {
                    '$match': {
                        departmentStatus: "resolved"
                    }
                },
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {

                        $or: [
                            { complaintId: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { complaintType: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            { postName: { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                            {
                                'mobileNumber': {
                                    '$regex': searchString
                                }
                            }
                        ]
                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();

            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countUserToExport: async (searchString) => {
        try {
            let result = 0
            if (searchString) {
                const filter = [
                    {
                        "$match": {
                            userType: { $not: { $eq: "admin" } },
                            userType: { $not: { $eq: "super user" } },
                        }
                    },
                    {
                        '$addFields': {
                            'mobile': {
                                '$toString': {
                                    '$toLong': '$mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $or: [
                                { userName: { "$regex": searchString, "$options": "i" } },
                                { userId: { "$regex": searchString, "$options": "i" } },
                                { userType: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobile': {
                                        '$regex': searchString
                                    }
                                }
                            ]


                        }
                    },
                ]
                const noOfRecords = await db.get().collection("user").aggregate(filter).toArray();
                result = noOfRecords.length


            } else {
                result = await db.get().collection('user').countDocuments({
                    "$and": [{ userType: { $not: { $eq: "admin" } } },
                    { userType: { $not: { $eq: "super user" } } }]
                });
            }
            return result
        } catch (error) {
            throw error;
        }
    },
    countSuperUserToExport: async (searchString) => {
        try {
            let result = 0
            if (searchString) {
                const filter = [
                    {
                        "$match": {
                            userType: "super user",
                        }
                    },
                    {
                        '$addFields': {
                            'mobile': {
                                '$toString': {
                                    '$toLong': '$mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $or: [
                                { userName: { "$regex": searchString, "$options": "i" } },
                                { userId: { "$regex": searchString, "$options": "i" } },
                                { userType: { "$regex": searchString, "$options": "i" } },
                                { "users.departmentName": { "$regex": searchString, "$options": "i" } },
                                { "users.subDepartmentName": { "$regex": searchString, "$options": "i" } },
                                { "users.postName": { "$regex": searchString, "$options": "i" } },
                                { "users.level": { "$regex": searchString, "$options": "i" } },
                                { "users.userId": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobile': {
                                        '$regex': searchString
                                    }
                                }
                            ]


                        }
                    },
                ]
                const noOfRecords = await db.get().collection("user").aggregate(filter).toArray();
                result = noOfRecords.length


            } else {
                result = await db.get().collection('user').countDocuments({ userType: "super user", });
            }
            return result
        } catch (error) {
            throw error;
        }
    },
    getSuperUserToExport: async (page, searchString) => {
        try {
            let result = []
            if (searchString) {
                const filter = [
                    {
                        "$match": {
                            userType: "super user",
                        }
                    },
                    {
                        '$addFields': {
                            'mobile': {
                                '$toString': {
                                    '$toLong': '$mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $or: [
                                { userName: { "$regex": searchString, "$options": "i" } },
                                { userId: { "$regex": searchString, "$options": "i" } },
                                { userType: { "$regex": searchString, "$options": "i" } },
                                { "users.departmentName": { "$regex": searchString, "$options": "i" } },
                                { "users.subDepartmentName": { "$regex": searchString, "$options": "i" } },
                                { "users.postName": { "$regex": searchString, "$options": "i" } },
                                { "users.level": { "$regex": searchString, "$options": "i" } },
                                { "users.userId": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobile': {
                                        '$regex': searchString
                                    }
                                },

                            ]


                        }
                    },
                    { $skip: (page - 1) * 25000 },
                    { $limit: 25000 }
                ]
                result = await db.get().collection("user").aggregate(filter).toArray();


            } else {
                result = await db.get().collection('user').find({ userType: "super user", }).limit(25000).skip((page - 1) * 25000).toArray();
            }
            return result
        } catch (error) {
            throw error;
        }
    },
    getUserToExport: async (page, searchString) => {
        try {
            let result = []
            if (searchString) {
                const filter = [
                    {
                        "$match": {
                            "$and": [
                                { userType: { $not: { $eq: "admin" } } },
                                { userType: { $not: { $eq: "super user" } } }
                            ]
                        }
                    },
                    {
                        '$addFields': {
                            'mobile': {
                                '$toString': {
                                    '$toLong': '$mobileNumber'
                                }
                            }
                        }
                    }, {
                        '$match': {
                            $or: [
                                { userName: { "$regex": searchString, "$options": "i" } },
                                { userId: { "$regex": searchString, "$options": "i" } },
                                { userType: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobile': {
                                        '$regex': searchString
                                    }
                                }
                            ]


                        }
                    },
                    { $skip: (page - 1) * 25000 }, { $limit: 25000 }
                ]
                result = await db.get().collection("user").aggregate(filter).toArray();

            } else {
                result = await db.get().collection('user').find({
                    "$and": [{ userType: { $not: { $eq: "admin" } } },
                    { userType: { $not: { $eq: "super user" } } }]
                }).limit(25000).skip((page - 1) * 25000).toArray();
            }
            return result
        } catch (error) {
            throw error;
        }
    },
    countAllResolvedComplaintToExport: async () => {
        try {
            const result = await db.get().collection('complaint').countDocuments({ departmentStatus: "resolved" });
            return result
        } catch (error) {
            throw error;
        }
    },
    countEscalatedComplaintsToExport: async () => {
        try {
            const result = await db.get().collection("complaint").countDocuments({ isComplaintEscalated: true });
            return result
        } catch (error) {
            throw error;

        }
    },
    getEscalatedComplaintsToExport: async (page) => {
        try {
            const result = await db.get().collection('complaint').find({ isComplaintEscalated: true }).limit(25000).skip((page - 1) * 25000).toArray();
            return result
        } catch (error) {
            throw error;

        }
    },
    getAllResolvedComplaintToExport: async (page) => {
        try {
            const result = await db.get().collection('complaint').find({ departmentStatus: "resolved" }).limit(25000).skip((page - 1) * 25000).toArray();
            return result
        } catch (error) {
            throw error;
        }
    },
    assignToSubDepartment: async (complaintId, assignToPost) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, { $set: assignToPost })
            return result;
        } catch (error) {
            throw error;
        }
    },
    //Public portal
    getAllDepartmentwithSubDepartment: async () => {
        try {
            const result = await db.get().collection('department').aggregate([
                {
                    '$addFields': {
                        'id': {
                            '$toString': '$_id'
                        }
                    }
                }, {
                    '$lookup': {
                        'from': 'subdepartment',
                        'localField': 'id',
                        'foreignField': 'departmentId',
                        'as': 'subdepartmentList'
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error
        }
    },
    getTotalComplaintCounts: async () => {
        try {
            const result = db.get().collection('complaint').countDocuments({});
            return result;
        } catch (error) {
            throw error;
        }
    },
    getClosedComplaintCount: async () => {
        try {
            const result = db.get().collection('complaint').countDocuments({ $or: [{ complaintStatus: "closed" }, { complaintStatus: "rejected" }] });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getReopenComplaintCount: async () => {
        try {
            const result = db.get().collection('complaint').countDocuments({ complaintStatus: "reopen" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getInProgressComplaintCount: async () => {
        try {
            const result = db.get().collection('complaint').countDocuments({ $or: [{ complaintStatus: "submitted" }, { complaintStatus: "reassigned" }, { complaintStatus: "resolved" }] });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getLevelOnePost: async (departmentId, subDepartmentId) => {
        try {
            const result = db.get().collection('postmanagement').findOne({ departmentId: departmentId, subDepartmentId: subDepartmentId, level: "Nodal Officer" });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getWebsiteVisitor: async () => {
        try {
            const result = db.get().collection('websiteVisitor').find({}).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateWebsiteVisitor: async (id, counter) => {
        try {
            const result = db.get().collection('websiteVisitor').updateOne({ _id: ObjectId(id) }, { $set: { counter: counter } });
            return result;
        } catch (error) {
            throw error;
        }
    },
    createWebsiteVisitor: async (counter) => {
        try {
            const result = db.get().collection('websiteVisitor').insertOne({ counter: counter });
            return result;
        } catch (error) {
            throw error;
        }
    },
    assignComplaint: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentPieChartCount: async (departmentId, level, postId, subDepartmentId, startDate, endDate) => {
        try {
            //match filter
            let matchFilter = {}
            if (level === "HOD") {
                matchFilter["departmentId"] = departmentId;
                matchFilter["subDepartmentId"] = subDepartmentId
            } else {
                matchFilter["$or"] = [
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                ]
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                matchFilter.updateDate = { $gte: fromDate, $lte: toDate }
            }

            const result = await db.get().collection('complaint').aggregate([
                {
                    $match: matchFilter
                },
                {
                    $group: {
                        _id: "$departmentStatus",
                        numberOfComplaint: {
                            $count: {}
                        }
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentPieChartCountForSuperUser: async (users, startDate, endDate) => {
        try {
            const departmentFilter = [];
            users.forEach(userDetails => {
                if (userDetails.level === "HOD") {
                    departmentFilter.push({
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId
                    })
                } else {
                    departmentFilter.push(
                        {
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            postId: userDetails.postId,
                            level: userDetails.level
                        },
                        {
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails.level
                        }
                    )
                }
            })
            let matchFilter = {
                $or: departmentFilter
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                matchFilter.updateDate = { $gte: fromDate, $lte: toDate }
            }

            const result = await db.get().collection('complaint').aggregate([
                {
                    $match: matchFilter
                },
                {
                    $group: {
                        _id: "$departmentStatus",
                        numberOfComplaint: {
                            $count: {}
                        }
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintForDepartment: async (complaintStatus, departmentId, subDepartmentId, postId, level, startDate, endDate, page) => {
        try {
            //match filter
            let filter = {}
            console.log("level", level, "complaintStatus", complaintStatus)
            if (level === "HOD") {
                filter["departmentStatus"] = complaintStatus
                filter["departmentId"] = departmentId;
                filter["subDepartmentId"] = subDepartmentId
            } else {
                filter["$or"] = [
                    { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                    { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                ]
            }
            // let filter = {
            //     departmentStatus: complaintStatus, departmentId: departmentId,
            // }

            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                // filter = {
                //     updateDate: { $gte: fromDate, $lte: toDate },
                //     departmentStatus: complaintStatus, departmentId: departmentId,
                // }
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(filter);
            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintForDepartmentForSuperUser: async (complaintStatus, users, startDate, endDate, page) => {
        try {
            const departmentFilter = []
            users.forEach(userDetails => {
                if (userDetails.level === "HOD") {
                    departmentFilter.push({
                        departmentStatus: complaintStatus,
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId
                    })
                } else {
                    departmentFilter.push(
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            postId: userDetails.postId,
                            level: userDetails.level
                        },
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails.level
                        }
                    )
                }

            })
            let filter = {
                $or: departmentFilter
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(filter);
            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    searchStatusWiseComplaintForDepartment: async (complaintStatus, departmentId, subDepartmentId, postId, level, startDate, endDate, searchString, page) => {
        try {
            let totalDocuments = 0;
            let departmentFilter = {};
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    departmentFilter["departmentId"] = departmentId;
                    departmentFilter["subDepartmentId"] = subDepartmentId
                } else {
                    departmentFilter["$or"] = [
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    departmentFilter["departmentStatus"] = complaintStatus;
                    departmentFilter["departmentId"] = departmentId;
                    departmentFilter["subDepartmentId"] = subDepartmentId
                } else {
                    departmentFilter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            }
            const aggregationFilter = [
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                },
                {
                    '$match': {
                        $and: [departmentFilter,
                            {
                                $or: [
                                    { complaintId: { "$regex": searchString, "$options": "i" } },
                                    { departmentName: { "$regex": searchString, "$options": "i" } },
                                    { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                    { complaintType: { "$regex": searchString, "$options": "i" } },
                                    { level: { "$regex": searchString, "$options": "i" } },
                                    { postName: { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                    { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                    {
                                        'mobileNumber': {
                                            '$regex': searchString
                                        }
                                    }
                                ]
                            }
                        ]
                    }
                }
            ]
            totalDocuments = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            aggregationFilter.push({ $skip: (page - 1) * limit }, { $limit: limit });
            const result = await db.get().collection('complaint').aggregate(aggregationFilter).sort({ updateDate: -1 }).toArray();


            // let matchFilter = {
            //     $and: [{
            //         departmentStatus: complaintStatus,
            //         departmentId: departmentId
            //     }, {
            //         $or: [
            //             { complaintId: { "$regex": searchString, "$options": "i" } },
            //             { departmentName: { "$regex": searchString, "$options": "i" } },
            //             { subDepartmentName: { "$regex": searchString, "$options": "i" } },
            //             { complaintType: { "$regex": searchString, "$options": "i" } },
            //             { level: { "$regex": searchString, "$options": "i" } },
            //             { postName: { "$regex": searchString, "$options": "i" } },
            //             { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
            //             { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
            //             { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
            //             {
            //                 'mobileNumber': {
            //                     '$regex': searchString
            //                 }
            //             }
            //         ]
            //     }]

            // }

            // if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
            //     const fromDate = new Date(startDate);
            //     const toDate = new Date(endDate);
            //     matchFilter = {
            //         updateDate: { $gte: fromDate, $lte: toDate },
            //         $or: [
            //             { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
            //             { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
            //         ]
            //     }
            // }

            // let totalDocuments = await db.get().collection('complaint').aggregate([
            //     {
            //         '$addFields': {
            //             'mobileNumber': {
            //                 '$toString': {
            //                     '$toLong': '$personalDetails.mobileNumber'
            //                 }
            //             }
            //         }
            //     }, {
            //         '$match': matchFilter
            //     }
            // ]).toArray();
            // let result = await db.get().collection('complaint').aggregate([
            //     {
            //         '$addFields': {
            //             'mobileNumber': {
            //                 '$toString': {
            //                     '$toLong': '$personalDetails.mobileNumber'
            //                 }
            //             }
            //         }
            //     }, {
            //         '$match': matchFilter
            //     },
            //     { $skip: (page - 1) * limit },
            //     { $limit: limit }
            // ]).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            console.log("error", error);
            throw error;
        }
    },
    searchStatusWiseComplaintForDepartmentForSuperUser: async (complaintStatus, users, startDate, endDate, searchString, page) => {
        try {
            const departmentFilter = [];
            users.forEach((userDetails) => {
                if (userDetails.level === "HOD") {
                    departmentFilter.push({
                        departmentStatus: complaintStatus,
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId
                    })
                } else {
                    departmentFilter.push(
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            postId: userDetails.postId,
                            level: userDetails.level
                        },
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails.level
                        }
                    )
                }
            })
            const searchFilters = [
                { complaintId: { "$regex": searchString, "$options": "i" } },
                { departmentName: { "$regex": searchString, "$options": "i" } },
                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                { complaintType: { "$regex": searchString, "$options": "i" } },
                { level: { "$regex": searchString, "$options": "i" } },
                { postName: { "$regex": searchString, "$options": "i" } },
                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.firstName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.lastName": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                {
                    'mobileNumber': {
                        '$regex': searchString
                    }
                }
            ]
            let andFilter = [
                {
                    $or: departmentFilter
                }, {
                    $or: searchFilters
                }
            ]
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                andFilter.push({
                    updateDate: { $gte: fromDate, $lte: toDate }
                })
            }

            const aggregationFilter = [
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                },
                {
                    '$match': {
                        $and: andFilter
                    }
                }
            ]

            let totalDocuments = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            aggregationFilter.push({ $skip: (page - 1) * limit }, { $limit: limit })
            const result = await db.get().collection('complaint').aggregate(aggregationFilter).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getDepartmentAndStatusWiseCount: async () => {
        try {
            const result = await db.get().collection('complaint').aggregate([
                {
                    '$group': {
                        '_id': {
                            'departmentStatus': '$departmentStatus',
                            'departmentId': '$departmentId'
                        },
                        'numberOfComplaint': {
                            '$count': {}
                        },
                        'departmentName': {
                            '$first': '$departmentName'
                        }
                    }
                }, {
                    '$project': {
                        'status': '$_id.departmentStatus',
                        'departmentId': '$_id.departmentId',
                        'numberOfComplaint': 1,
                        'departmentName': 1,
                        "_id": 0
                    }
                }, {
                    '$group': {
                        '_id': '$departmentId',
                        'complaintDetails': {
                            '$push': '$$ROOT'
                        },
                        'departmentName': {
                            '$first': '$departmentName'
                        }
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    countStatusWiseComplaintForDepartmentToExport: async (complaintStatus, departmentId, subDepartmentId, postId, level, startDate, endDate) => {
        try {
            let filter = {};
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    filter["departmentStatus"] = complaintStatus;
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            };
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            };
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    countStatusWiseComplaintForDepartmentToExportForSuperUser: async (complaintStatus, users, startDate, endDate) => {
        try {
            const departmentFilter = [];
            users.forEach((userDetails) => {
                if (userDetails.level === "HOD") {
                    departmentFilter.push({
                        departmentStatus: complaintStatus,
                        departmentId: userDetails?.departmentId,
                        subDepartmentId: userDetails?.subDepartmentId
                    })
                } else {
                    departmentFilter.push(
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            postId: userDetails.postId,
                            level: userDetails.level
                        },
                        {
                            departmentStatus: complaintStatus,
                            departmentId: userDetails?.departmentId,
                            subDepartmentId: userDetails?.subDepartmentId,
                            level: userDetails.level
                        }
                    )
                }
            })
            let filter = {
                $or: departmentFilter
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintForDepartmentToExport: async (complaintStatus, departmentId, subDepartmentId, postId, level, startDate, endDate, page) => {
        try {
            let filter = {}
            if (complaintStatus === "all") {
                if (level === "HOD") {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            } else {
                if (level === "HOD") {
                    filter["departmentStatus"] = complaintStatus;
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                } else {
                    filter["$or"] = [
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level },
                        { departmentStatus: complaintStatus, departmentId: departmentId, subDepartmentId: subDepartmentId, level: level }
                    ]
                }
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseComplaintForDepartmentToExportForSuperUser: async (complaintStatus, users, startDate, endDate, page) => {
        try {
            const departmentFilter = await addSuperUserDepartmentFilters(users, complaintStatus);
            let filter = {
                $or: departmentFilter
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    //Graph management
    getDepartmentWiseGraphData: async (startDate, endDate) => {
        try {
            let matchFilter = {}
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                matchFilter = {
                    "complaints.updateDate": { $gte: fromDate, $lte: toDate }
                }
            }

            const result = await db.get().collection('department').aggregate([
                {
                    '$addFields': {
                        'id': {
                            '$toString': '$_id'
                        }
                    }
                }, {
                    '$lookup': {
                        'from': 'complaint',
                        'localField': 'id',
                        'foreignField': 'departmentId',
                        'as': 'complaints'
                    }
                },
                {
                    "$match": matchFilter
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    //get sub department wise graph data
    getSubDepartmentWiseGraphData: async (departmentId, startDate, endDate) => {
        try {

            let matchFilter = {}
            if (departmentId) {
                matchFilter.departmentId = departmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1))
                matchFilter = {
                    ...matchFilter,
                    "updateDate": { $gte: fromDate, $lte: toDate }
                }
            }


            const result = await db.get().collection('complaint').aggregate([
                {
                    '$match': matchFilter
                }, {
                    '$group': {
                        '_id': '$subDepartmentId',
                        'complaints': {
                            '$push': '$$ROOT'
                        },
                        'subDepartmentName': {
                            '$first': '$subDepartmentName'
                        }
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByStatus: async (complaintStatus, departmentId, startDate, endDate, page) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                departmentId: departmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    departmentId: departmentId
                }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(filter);

            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentComplaintByStatus: async (complaintStatus, subDepartmentId, startDate, endDate, page) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                subDepartmentId: subDepartmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    subDepartmentId: subDepartmentId
                }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(filter);

            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                totalPages: Math.ceil(totalDocuments / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByStatusBySearch: async (complaintStatus, departmentId, startDate, endDate, searchString, page) => {
        try {
            let matchFilter = {
                departmentStatus: complaintStatus,
                departmentId: departmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                matchFilter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    departmentId: departmentId
                }
            }
            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                }
            ]).toArray();
            result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentComplaintByStatusBySearch: async (complaintStatus, subDepartmentId, startDate, endDate, searchString, page) => {
        try {
            let matchFilter = {
                departmentStatus: complaintStatus,
                subDepartmentId: subDepartmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                matchFilter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    subDepartmentId: subDepartmentId
                }
            }
            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                }
            ]).toArray();
            result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countDepartmentComplaintByStatusToExport: async (complaintStatus, departmentId, startDate, endDate) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                departmentId: departmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    departmentId: departmentId
                }
            }

            const result = await db.get().collection('complaint').countDocuments(filter);
            return result
        } catch (error) {
            throw error;
        }
    },
    countSubDepartmentComplaintByStatusToExport: async (complaintStatus, subDepartmentId, startDate, endDate) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                subDepartmentId: subDepartmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    subDepartmentId: subDepartmentId
                }
            }

            const result = await db.get().collection('complaint').countDocuments(filter);
            return result
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByStatusToExport: async (complaintStatus, departmentId, startDate, endDate, page) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                departmentId: departmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    departmentId: departmentId
                }
            }

            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentComplaintByStatusToExport: async (complaintStatus, subDepartmentId, startDate, endDate, page) => {
        try {
            let filter = {
                departmentStatus: complaintStatus,
                subDepartmentId: subDepartmentId
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    departmentStatus: complaintStatus,
                    subDepartmentId: subDepartmentId
                }
            }

            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result
        } catch (error) {
            throw error;
        }
    },
    getStatusWiseGraphData: async (startDate, endDate) => {
        try {
            let matchFilter = {}
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const tillDate = new Date(endDate);
                const toDate = new Date(tillDate.setDate(tillDate.getDate() + 1));
                matchFilter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                }
            };
            const result = await db.get().collection('complaint').aggregate([
                {
                    $match: matchFilter
                },
                {
                    $group: {
                        _id: "$departmentStatus",
                        numberOfComplaint: {
                            $count: {}
                        }
                    }
                }
            ]).toArray();
            return result;

        } catch (error) {
            throw error;
        }
    },
    getAgingGraphData: async (startDate, endDate, byFilter) => {
        try {
            const fromDate = new Date(endDate);
            const toDate = new Date(startDate);
            let matchFilter = {
                updateDate: { $gte: fromDate, $lte: toDate },
            }

            if (byFilter === "creationDate") {
                matchFilter = {
                    creationDate: { $gte: fromDate, $lte: toDate },
                }
            }

            const result = await db.get().collection('complaint').aggregate([
                {
                    $match: matchFilter
                },
                {
                    $group: {
                        _id: "$departmentStatus",
                        numberOfComplaint: {
                            $count: {}
                        }
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentWisePendingComplaintCount: async () => {
        try {
            const result = await db.get().collection('complaint').aggregate([
                {
                    "$match": {
                        departmentStatus: "new"
                    }
                },
                {
                    '$project': {
                        'departmentId': 1,
                        'daysPending': {
                            '$floor': {
                                '$divide': [
                                    {
                                        '$subtract': [
                                            new Date(), '$updateDate'
                                        ]
                                    }, 86400000
                                ]
                            }
                        }
                    }
                }, {
                    '$group': {
                        '_id': {
                            'department': '$departmentId',
                            'daysPending': {
                                '$switch': {
                                    'branches': [
                                        {
                                            'case': {
                                                '$lte': [
                                                    '$daysPending', 15
                                                ]
                                            },
                                            'then': '0-15 days'
                                        }, {
                                            'case': {
                                                '$lte': [
                                                    '$daysPending', 25
                                                ]
                                            },
                                            'then': '15-25 days'
                                        }
                                    ],
                                    'default': '25-30 days'
                                }
                            }
                        },
                        'count': {
                            '$sum': 1
                        }
                    }
                }, {
                    '$project': {
                        'department': '$_id.department',
                        'daysPending': '$_id.daysPending',
                        'count': 1,
                        '_id': 0
                    }
                }, {
                    '$group': {
                        '_id': '$department',
                        'agingData': {
                            '$push': '$$ROOT'
                        }
                    }
                }
            ]).toArray();

            return result;
        } catch (error) {
            throw error;
        }
    },
    getComplaintByAging: async (complaintStatus, startDate, endDate, byFilter, page) => {
        try {
            const fromDate = new Date(endDate);
            const toDate = new Date(startDate);
            let matchFilter = {
                departmentStatus: complaintStatus,
                updateDate: { $gte: endDate, $lte: startDate },
            }

            if (byFilter === "creationDate") {
                matchFilter = {
                    departmentStatus: complaintStatus,
                    creationDate: { $gte: endDate, $lte: startDate },
                }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(matchFilter)
            const result = await db.get().collection('complaint').find(matchFilter).limit(limit).skip((page - 1) * limit).toArray();
            return {
                complaints: result,
                totalPages: Math.ceil(totalDocuments / limit),
            };
        } catch (error) {
            throw error;
        }
    },
    getComplaintByAgingBySearch: async (complaintStatus, startDate, endDate, byFilter, searchString, page) => {
        try {
            const fromDate = new Date(endDate);
            const toDate = new Date(startDate);
            let matchFilter = {
                departmentStatus: complaintStatus,
                updateDate: { $gte: endDate, $lte: startDate },
            }
            if (byFilter === "creationDate") {
                matchFilter = {
                    departmentStatus: complaintStatus,
                    creationDate: { $gte: endDate, $lte: startDate },
                }
            }

            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                }
            ]).toArray();
            result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();

            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countComplaintByAgingToExport: async (complaintStatus, startDate, endDate, byFilter) => {
        try {
            const fromDate = new Date(endDate);
            const toDate = new Date(startDate);
            let matchFilter = {
                departmentStatus: complaintStatus,
                updateDate: { $gte: endDate, $lte: startDate },
            }

            if (byFilter === "creationDate") {
                matchFilter = {
                    departmentStatus: complaintStatus,
                    creationDate: { $gte: endDate, $lte: startDate },
                }
            }
            const result = await db.get().collection('complaint').countDocuments(matchFilter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getComplaintByAgingToExport: async (complaintStatus, startDate, endDate, byFilter, page) => {
        try {
            const fromDate = new Date(endDate);
            const toDate = new Date(startDate);
            let matchFilter = {
                departmentStatus: complaintStatus,
                updateDate: { $gte: endDate, $lte: startDate },
            }

            if (byFilter === "creationDate") {
                matchFilter = {
                    departmentStatus: complaintStatus,
                    creationDate: { $gte: endDate, $lte: startDate },
                }
            }
            const result = await db.get().collection('complaint').find(matchFilter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getUserSatisfactionGraphData: async (startDate, endDate) => {
        try {
            let matchFilter = {}
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                matchFilter = {
                    "complaints.updateDate": { $gte: fromDate, $lte: toDate }
                }
            }

            const result = await db.get().collection('department').aggregate([
                {
                    '$addFields': {
                        'id': {
                            '$toString': '$_id'
                        }
                    }
                }, {
                    '$lookup': {
                        'from': 'complaint',
                        'localField': 'id',
                        'foreignField': 'departmentId',
                        'as': 'complaints'
                    }
                },
                {
                    "$match": matchFilter
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByRating: async (rating, departmentId, startDate, endDate, page) => {
        try {

            let filter = {
                rating: rating,
                departmentId: departmentId
            }
            if (rating === "reopen") {
                filter = {
                    departmentStatus: rating,
                    departmentId: departmentId
                }
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    rating: rating,
                    departmentId: departmentId
                }
            }
            const totalDocuments = await db.get().collection('complaint').countDocuments(filter)
            const result = await db.get().collection('complaint').find(filter).sort({ updateDate: -1 }).toArray();
            return {
                complaints: result,
                totalPages: Math.ceil(totalDocuments / limit),
            };
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByRatingBySearch: async (rating, departmentId, startDate, endDate, searchString, page) => {
        try {
            let matchFilter = {
                rating: rating,
                departmentId: departmentId
            }
            if (rating === "reopen") {
                matchFilter = {
                    departmentStatus: rating,
                    departmentId: departmentId
                }
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                matchFilter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    rating: rating,
                    departmentId: departmentId
                }
            }

            totalDocuments = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                }
            ]).toArray();

            result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        $and: [matchFilter, {
                            $or: [
                                { complaintId: { "$regex": searchString, "$options": "i" } },
                                { departmentName: { "$regex": searchString, "$options": "i" } },
                                { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                                { complaintType: { "$regex": searchString, "$options": "i" } },
                                { level: { "$regex": searchString, "$options": "i" } },
                                { postName: { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                                { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                                {
                                    'mobileNumber': {
                                        '$regex': searchString
                                    }
                                }
                            ]
                        }]

                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();

            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;
        }
    },
    countDepartmentComplaintByRatingToExport: async (rating, departmentId, startDate, endDate) => {
        try {

            let filter = {
                rating: rating,
                departmentId: departmentId
            }
            if (rating === "reopen") {
                filter = {
                    departmentStatus: rating,
                    departmentId: departmentId
                }
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    rating: rating,
                    departmentId: departmentId
                }
            }
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getDepartmentComplaintByRatingToExport: async (rating, departmentId, startDate, endDate, page) => {
        try {

            let filter = {
                rating: rating,
                departmentId: departmentId
            }
            if (rating === "reopen") {
                filter = {
                    departmentStatus: rating,
                    departmentId: departmentId
                }
            }
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate)
                const toDate = new Date(endDate)
                filter = {
                    updateDate: { $gte: fromDate, $lte: toDate },
                    rating: rating,
                    departmentId: departmentId
                }
            }
            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    saveOTP: async (mobileNumber, OTP, expireAt) => {
        try {
            //expire opt after 5 min
            await db.get().collection('otp').createIndex({ "expireAt": 1 }, { expireAfterSeconds: 300 });
            const result = await db.get().collection('otp').insertOne({ mobileNumber, OTP, expireAt });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getOTPByMobileNo: async (mobileNumber) => {
        try {
            const result = await db.get().collection('otp').find({ mobileNumber: mobileNumber }).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    saveNoOTPAttempt: async (mobileNumber, attempt) => {
        try {
            const expireAt = new Date()
            //remove data from database after 1 day
            await db.get().collection('otpAttempt').createIndex({ "expireAt": 1 }, { expireAfterSeconds: 86400 });
            const result = await db.get().collection('otpAttempt').insertOne({ mobileNumber, attempt, expireAt });
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateNoOTPAttempt: async (mobileNumber, attempt) => {
        try {
            const expireAt = new Date()
            await db.get().collection('otpAttempt').createIndex({ "expireAt": 1 }, { expireAfterSeconds: 86400 });

            const result = await db.get().collection('otpAttempt').updateOne({ mobileNumber: mobileNumber }, { $set: { expireAt: expireAt, attempt: attempt } });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getNoOfOTPAttempt: async (mobileNumber) => {
        try {
            const result = await db.get().collection('otpAttempt').findOne({ mobileNumber: mobileNumber });
            return result;
        } catch (error) {
            throw error;
        }
    },
    getNoOfFailedOTPAttempt: async (mobileNumber) => {
        try {
            const result = await db.get().collection('failedOtpAttempt').findOne({ mobileNumber: mobileNumber })
            return result;
        } catch (error) {
            throw error;
        }
    },
    saveNoOfFailedOTPAttempt: async (mobileNumber, attempt) => {
        try {
            const expireAt = new Date()
            //remove data from database after 1 day
            await db.get().collection('failedOtpAttempt').createIndex({ "expireAt": 1 }, { expireAfterSeconds: 86400 });
            const result = await db.get().collection('failedOtpAttempt').insertOne({ mobileNumber, attempt, expireAt });
            return result;
        } catch (error) {
            throw error;
        }
    },
    updateNoOfFailedOTPAttempt: async (mobileNumber, attempt) => {
        try {
            const expireAt = new Date()
            await db.get().collection('failedOtpAttempt').createIndex({ "expireAt": 1 }, { expireAfterSeconds: 86400 });

            const result = await db.get().collection('failedOtpAttempt').updateOne({ mobileNumber: mobileNumber }, { $set: { expireAt: expireAt, attempt: attempt } });
            return result;
        } catch (error) {
            throw error;
        }
    },
    //services for cron job
    getNewComplaint: async () => {
        try {
            const result = await db.get().collection('complaint').find({ complaintStatus: "submitted", departmentStatus: "new" }).toArray();
            return result;
        } catch (error) {
            throw error;

        }
    },
    getInProgressComplaint: async () => {
        try {
            const result = await db.get().collection('complaint').find({ departmentStatus: "reassigned" }).toArray();
            return result;
        } catch (error) {
            throw error;

        }
    },
    assignedToHigherHierarchy: async (complaintId, dataToUpdate) => {
        try {
            const result = await db.get().collection('complaint').updateOne({ complaintId: complaintId }, dataToUpdate);
            return result;
        } catch (error) {
            throw error;

        }
    },
    addNotification: async (dataToInsert) => {
        try {
            const result = await db.get().collection('notification').insertOne(dataToInsert);
            return result;
        } catch (error) {
            throw error;

        }
    },
    getDepartmentWiseEscalatedComplaint: async () => {
        try {
            const result = await db.get().collection('department').aggregate([
                {
                    '$addFields': {
                        'id': {
                            '$toString': '$_id'
                        }
                    }
                }, {
                    '$lookup': {
                        'from': 'complaint',
                        'localField': 'id',
                        'foreignField': 'departmentId',
                        'as': 'complaints'
                    }
                },
                {
                    "$match": {
                        "complaints.isComplaintEscalated": true
                    }
                }
            ]).toArray();
            return result;
        } catch (error) {
            throw error;

        }
    },
    getEscalatedComplaints: async (departmentId, page) => {
        try {
            const totalDocuments = await db.get().collection("complaint").countDocuments({ departmentId: departmentId, isComplaintEscalated: true });
            const result = await db.get().collection('complaint').find({ departmentId: departmentId, isComplaintEscalated: true }).sort({ updateDate: -1 }).limit(limit).skip((page - 1) * limit).toArray();
            return {
                complaints: result,
                totalPages: Math.ceil(totalDocuments / limit)
            };
        } catch (error) {
            throw error;

        }
    },
    getEscalatedComplaintsBySearch: async (departmentId, searchString, page) => {
        try {
            const totalDocuments = await db.get().collection("complaint").aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        "departmentId": departmentId,
                        "isComplaintEscalated": true,
                        $or: [
                            { complaintId: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            { complaintType: { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                            { mobileNumber: { "$regex": searchString, "$options": "i" } }
                        ]
                    }
                }
            ]).toArray();

            const result = await db.get().collection('complaint').aggregate([
                {
                    '$addFields': {
                        'mobileNumber': {
                            '$toString': {
                                '$toLong': '$personalDetails.mobileNumber'
                            }
                        }
                    }
                }, {
                    '$match': {
                        "departmentId": departmentId,
                        "isComplaintEscalated": true,
                        $or: [
                            { complaintId: { "$regex": searchString, "$options": "i" } },
                            { departmentName: { "$regex": searchString, "$options": "i" } },
                            { subDepartmentName: { "$regex": searchString, "$options": "i" } },
                            { level: { "$regex": searchString, "$options": "i" } },
                            { complaintType: { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.areaType": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.city": { "$regex": searchString, "$options": "i" } },
                            { "personalDetails.gramPanchayat": { "$regex": searchString, "$options": "i" } },
                            { mobileNumber: { "$regex": searchString, "$options": "i" } }
                        ]
                    }
                },
                { $skip: (page - 1) * limit },
                { $limit: limit }
            ]).sort({ updateDate: -1 }).toArray();
            return {
                totalPages: Math.ceil(totalDocuments.length / limit),
                complaints: result
            };
        } catch (error) {
            throw error;

        }
    },
    getEscalatedComplaintCount: async () => {
        try {
            const result = await db.get().collection("complaint").countDocuments({ isComplaintEscalated: true });
            return result;
        } catch (error) {
            throw error
        }
    },
    getResolvedComplaintCount: async () => {
        try {
            const result = await db.get().collection('complaint').countDocuments({ departmentStatus: "resolved" })
            return result;
        } catch (error) {
            throw error
        }
    },
    getDepartmentComplaintCount: async (departmentId, subDepartmentId, postId, level) => {
        try {
            const result = await db.get().collection('complaint').countDocuments({
                $or: [
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "new" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reopen" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reopen" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, postId: postId, level: level, departmentStatus: "reassigned" },
                    { departmentId: departmentId, subDepartmentId: subDepartmentId, level: level, departmentStatus: "reassigned" }]
            });
            return result;
        } catch (error) {
            throw error
        }
    },
    getSuperComplaintCount: async (users) => {
        try {
            let matchFilter = [];
            users.forEach((userDetails) => {
                matchFilter.push(
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "new" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reopen" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, postId: userDetails.postId, level: userDetails.level, departmentStatus: "reassigned" },
                    { departmentId: userDetails.departmentId, subDepartmentId: userDetails.subDepartmentId, level: userDetails.level, departmentStatus: "reassigned" }
                )
            })
            const result = await db.get().collection('complaint').countDocuments({ $or: matchFilter });
            return result;
        } catch (error) {
            throw error
        }
    },
    getNotification: async () => {
        try {
            const result = await db.get().collection("notification").find({}).sort({ isSeen: -1, creationDate: -1 }).toArray();
            return result;
        } catch (error) {
            throw error
        }
    },
    markNotificationAsSeen: async (notificationId) => {
        try {
            const result = await db.get().collection("notification").updateOne({ _id: ObjectId(notificationId) }, { $set: { isSeen: true } });
            return result;
        } catch (error) {
            throw error
        }
    },
    deleteNotification: async (notificationId) => {
        try {
            const result = await db.get().collection("notification").deleteOne({ _id: ObjectId(notificationId) });
            return result;
        } catch (error) {
            throw error
        }
    },
    getUnseenNotificationCount: async () => {
        try {
            const result = await db.get().collection("notification").countDocuments({ isSeen: false });
            return result;
        } catch (error) {
            throw error
        }
    },
    countNumberOfComplaintToExport: async (isExport, filterBy, departmentId, subDepartmentId, postId, level, complaintStatus, startDate, endDate,) => {
        try {
            let filter = {};
            if (complaintStatus === 'all') {
                filter["departmentStatus"] = { $not: { $eq: "rejected" } };
            } else {
                filter["departmentStatus"] = complaintStatus;
            }
            console.log('isExport count', isExport, filterBy, departmentId);
            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            } else {
                if (level === 'HOD') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter['$or'] = [{
                        departmentId: departmentId,
                        subDepartmentId: subDepartmentId,
                        postId: postId,
                        level: level,
                    },
                    {
                        departmentId: departmentId,
                        subDepartmentId: subDepartmentId,
                        level: level,
                    }
                    ]
                }
            }

            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            console.log('filter', filter)
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getSubdepartmentWiseComplaintToExport: async (isExport, filterBy, departmentId, subDepartmentId, postId, level, complaintStatus, startDate, endDate, page) => {
        try {
            let filter = {};
            if (complaintStatus === 'all') {
                filter["departmentStatus"] = { $not: { $eq: "rejected" } };
            } else {
                filter["departmentStatus"] = complaintStatus;
            }
            console.log('isExport file', isExport, filterBy, departmentId);
            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            } else {
                if (level === 'HOD') {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId;
                } else {
                    filter['$or'] = [{
                        departmentId: departmentId,
                        subDepartmentId: subDepartmentId,
                        postId: postId,
                        level: level,
                    },
                    {
                        departmentId: departmentId,
                        subDepartmentId: subDepartmentId,
                        level: level,
                    }
                    ]

                }
            }

            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }



            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getUserAccessWiseDepartments: async (departmentId) => {
        try {
            return await db.get().collection('department').find({ _id: ObjectId(departmentId) }).toArray();
        } catch (error) {
            throw error;
        }
    },
    getSuperUsersDepartment: async (userId) => {
        try {
            const result = await db.get().collection('user').aggregate([
                {
                    '$match': {
                        'userId': userId
                    }
                }, {
                    '$addFields': {
                        'departmentId': {
                            '$map': {
                                'input': '$users',
                                'in': '$$this.departmentId'
                            }
                        }
                    }
                }, {
                    '$lookup': {
                        'from': 'department',
                        'let': {
                            'departmentId': '$departmentId'
                        },
                        'pipeline': [
                            {
                                '$addFields': {
                                    'departmentId': {
                                        '$toString': '$_id'
                                    }
                                }
                            }, {
                                '$match': {
                                    '$expr': {
                                        '$in': [
                                            '$departmentId', '$$departmentId'
                                        ]
                                    }
                                }
                            }, {
                                '$project': {
                                    'departmentName': 1
                                }
                            }
                        ],
                        'as': 'department'
                    }
                }, {
                    '$project': {
                        'department': 1,
                        '_id': 0
                    }
                }
            ]).toArray();
            return result[0].department;
        } catch (error) {
            throw error;
        }
    },
    countNumberOfComplaintSubDepartmentWise: async (isExport, filterBy, users, complaintStatus, departmentId, subDepartmentId, startDate, endDate) => {
        try {
            let filter = {}
            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            } else {
                const departmentFilter = [];
                if (complaintStatus === "all") {
                    users.forEach((userDetails) => {
                        if (userDetails.level === "HOD") {
                            departmentFilter.push({
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId
                            })
                        } else {
                            departmentFilter.push(
                                {
                                    departmentStatus: { $not: { $eq: "rejected" } },
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    postId: userDetails.postId,
                                    level: userDetails.level
                                },
                                {
                                    departmentStatus: { $not: { $eq: "rejected" } },
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    level: userDetails.level
                                }
                            )
                        }
                    })
                } else {
                    users.forEach((userDetails) => {
                        if (userDetails.level === "HOD") {
                            departmentFilter.push({
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId
                            })
                        } else {
                            departmentFilter.push(
                                {
                                    departmentStatus: complaintStatus,
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    postId: userDetails.postId,
                                    level: userDetails.level
                                },
                                {
                                    departmentStatus: complaintStatus,
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    level: userDetails.level
                                }
                            )
                        }
                    })
                }
                filter = {
                    '$or': departmentFilter
                }
            }


            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    exportSubDepartmentWiseComplaint: async (isExport, filterBy, users, complaintStatus, departmentId, subDepartmentId, startDate, endDate, page) => {
        try {
            let filter = {}
            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            } else {
                const departmentFilter = [];
                if (complaintStatus === "all") {
                    users?.forEach((userDetails) => {
                        if (userDetails.level === "HOD") {
                            departmentFilter.push({
                                departmentStatus: { $not: { $eq: "rejected" } },
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId
                            })
                        } else {
                            departmentFilter.push(
                                {
                                    departmentStatus: { $not: { $eq: "rejected" } },
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    postId: userDetails.postId,
                                    level: userDetails.level
                                },
                                {
                                    departmentStatus: { $not: { $eq: "rejected" } },
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    level: userDetails.level
                                }
                            )
                        }
                    })
                } else {
                    users?.forEach((userDetails) => {
                        if (userDetails.level === "HOD") {
                            departmentFilter.push({
                                departmentStatus: complaintStatus,
                                departmentId: userDetails?.departmentId,
                                subDepartmentId: userDetails?.subDepartmentId
                            })
                        } else {
                            departmentFilter.push(
                                {
                                    departmentStatus: complaintStatus,
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    postId: userDetails.postId,
                                    level: userDetails.level
                                },
                                {
                                    departmentStatus: complaintStatus,
                                    departmentId: userDetails?.departmentId,
                                    subDepartmentId: userDetails?.subDepartmentId,
                                    level: userDetails.level
                                }
                            )
                        }
                    })
                }
                filter = {
                    '$or': departmentFilter
                }
            }

            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').find(filter).limit(25000).skip((page - 1) * 25000).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    countStatusWiseComplaintToExportForCustomerUser: async (isExport, filterBy, departmentId, subDepartmentId, complaintStatus, startDate, endDate) => {
        try {
            let filter = {};
            if (complaintStatus === "all") {
                filter["departmentStatus"] = { $not: { $eq: "rejected" } }
            } else {
                filter["departmentStatus"] = complaintStatus;
            }

            if (isExport === true) {
                if (filterBy === 'department') {
                    filter["departmentId"] = departmentId;
                } else {
                    filter["departmentId"] = departmentId;
                    filter["subDepartmentId"] = subDepartmentId
                }
            }

            //add date filter 
            if (!(["", null, undefined].includes(startDate)) && !(["", null, undefined].includes(endDate))) {
                const fromDate = new Date(startDate);
                const toDate = new Date(endDate);
                filter.updateDate = { $gte: fromDate, $lte: toDate }
            }
            const result = await db.get().collection('complaint').countDocuments(filter);
            return result;
        } catch (error) {
            throw error;
        }
    },
    getSubDepartments: async () => {
        try {
            let filter = {}
            return await db.get().collection('subdepartment').find(filter).toArray();
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentWiseComplaintCount: async (subDepartmentId, complaintStatus = "all") => {
        try {
            let filter = {
                subDepartmentId
            }
            if (complaintStatus !== "all") {
                filter.departmentStatus = complaintStatus;
            }
            return await db.get().collection('complaint').countDocuments(filter);
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentAndStatusWiseCount: async (departmentId) => {
        try {
            const aggregationFilter = [
                {
                    '$group': {
                        '_id': {
                            'departmentStatus': '$departmentStatus',
                            'subDepartmentId': '$subDepartmentId'
                        },
                        'numberOfComplaint': {
                            '$count': {}
                        },
                        'departmentName': {
                            '$first': '$departmentName'
                        },
                        'subDepartmentName': {
                            '$first': '$subDepartmentName'
                        }
                    }
                }, {
                    '$project': {
                        'status': '$_id.departmentStatus',
                        'subDepartmentId': '$_id.subDepartmentId',
                        'numberOfComplaint': 1,
                        'departmentName': 1,
                        "subDepartmentName": 1,
                        "_id": 0
                    }
                }, {
                    '$group': {
                        '_id': '$subDepartmentId',
                        'complaintDetails': {
                            '$push': '$$ROOT'
                        },
                        'departmentName': {
                            '$first': '$departmentName'
                        },
                        'subDepartmentName': {
                            '$first': '$subDepartmentName'
                        },
                    }
                }
            ]
            if (departmentId) {
                aggregationFilter.unshift({
                    "$match": { departmentId }
                })
            }
            const result = await db.get().collection('complaint').aggregate(aggregationFilter).toArray();
            return result;
        } catch (error) {
            throw error;
        }
    },
    getSubDepartmentWisePendingComplaintCount: async (departmentId) => {
        try {
            let matchFilter = {
                departmentStatus: "new"
            }
            if (departmentId) {
                matchFilter.departmentId = departmentId;
            }
            const result = await db.get().collection('complaint').aggregate([
                {
                    "$match": matchFilter
                },
                {
                    '$project': {
                        'subDepartmentId': 1,
                        'daysPending': {
                            '$floor': {
                                '$divide': [
                                    {
                                        '$subtract': [
                                            new Date(), '$updateDate'
                                        ]
                                    }, 86400000
                                ]
                            }
                        }
                    }
                }, {
                    '$group': {
                        '_id': {
                            'subDepartmentId': '$subDepartmentId',
                            'daysPending': {
                                '$switch': {
                                    'branches': [
                                        {
                                            'case': {
                                                '$lte': [
                                                    '$daysPending', 15
                                                ]
                                            },
                                            'then': '0-15 days'
                                        }, {
                                            'case': {
                                                '$lte': [
                                                    '$daysPending', 25
                                                ]
                                            },
                                            'then': '15-25 days'
                                        }
                                    ],
                                    'default': '25-30 days'
                                }
                            }
                        },
                        'count': {
                            '$sum': 1
                        }
                    }
                }, {
                    '$project': {
                        'subDepartmentId': '$_id.subDepartmentId',
                        'daysPending': '$_id.daysPending',
                        'count': 1,
                        '_id': 0
                    }
                }, {
                    '$group': {
                        '_id': '$subDepartmentId',
                        'agingData': {
                            '$push': '$$ROOT'
                        }
                    }
                }
            ]).toArray();

            return result;
        } catch (error) {
            throw error;
        }
    },
}

module.exports = adminServices;