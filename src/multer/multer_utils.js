module.exports.multerFileTypeFilterForPdfFileOnly = (req, file, cb) => {
    if (file.mimetype === './application/pdf') {
        cb(null, true)
    } else {
        cb({ code: "ONLY_PDF_ARE_ALLOWED" }, false);
    }
}

module.exports.MULTER_UPLOAD_SIZE_LIMIT = 2000000;
module.exports.MULTER_IMAGE_UPLOAD_SIZE_LIMIT = 400000;

module.exports.multerFileTypeFilterForPdfJpgAndJpeg = (req, file, cb) => {
    if (file.mimetype === 'application/pdf' || file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'image/png') {
        // check for extension also
        const extension = file.originalname.split('.').pop(); // this will give last element

        // check for if extension allowed
        if (["pdf", "jpeg", "jpg", "png"].includes(extension)) {
            cb(null, true);
        } else {
            cb({ code: "ONLY_IMAGE_AND_PDF_ALLOWED" }, false);
        }
    } else {
        cb({ code: "ONLY_IMAGE_AND_PDF_ALLOWED" }, false);
    }
}

module.exports.multerFileTypeImage = (req, file, cb) => {
   
    if (file.mimetype === 'image/jpeg' || file.mimetype === 'image/jpg' || file.mimetype === 'image/png') {
        // check for extension also
        const extension = file.originalname.split('.').pop(); // this will give last element
        // check for if extension allowed
        if (["jpeg", "jpg", "png"].includes(extension)) {
            cb(null, true);
        } else {
            cb({ code: "ONLY_IMAGE_ALLOWED" }, false);
        };
    } else {
        cb({ code: "ONLY_IMAGE_ALLOWED" }, false);
    };
};


module.exports.runMiddleware = (req, res, fn) => {
    return new Promise((resolve, reject) => {
        fn(req, res, (result) => {
            if (result instanceof Error) {
                return reject(result)
            }
            return resolve(result)
        });
    });
};