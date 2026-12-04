const multer = require('multer');
const fs = require('fs');
const uuid = require('uuid');
const multerUtils = require('./multer_utils');


const multerStorage = multer.diskStorage({
    destination: function (req, file, cb) {
        const path = `./public/upload/attachment/`;
        if (!fs.existsSync(path)) {
            fs.mkdirSync(path)
        }
        cb(null, path)
    },
    filename: function (req, file, cb) {
        try {
            const originalName = uuid.v4().toString();
            const extension = file.mimetype.split("/")[1];// extract extension
            const filename = `${originalName}.${extension}`;
            cb(null, filename);
        }
        catch (error) {
            cb(error, null);
        }
    }
});

const uploadAttachResolveFile = multer({ storage: multerStorage, limits: { fileSize: multerUtils?.MULTER_UPLOAD_SIZE_LIMIT}, fileFilter: multerUtils?.multerFileTypeFilterForPdfJpgAndJpeg });
module.exports = uploadAttachResolveFile;
