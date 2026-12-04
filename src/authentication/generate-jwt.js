const jwt = require("jsonwebtoken");


const secretKey = process.env.SECRECT_KEY;

module.exports = function generateUserJwt(isUserExist) {
  return jwt.sign(isUserExist, secretKey, { expiresIn: process.env.JWT_EXPIRE_TIME });
};
