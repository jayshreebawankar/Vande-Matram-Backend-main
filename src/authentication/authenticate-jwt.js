const jwt = require("jsonwebtoken");
const db = require("../../dbconfig");


const authenticateUserJWT = async (request, response, next) => {
  try {
    const authHeader = request.header('authorization');
    if (authHeader) {
      const token = authHeader.split(' ')[1];

      jwt.verify(token, process.env.SECRECT_KEY, async (err, userObject) => {
        if (err) {
          response.status(200).json({
            status: "JWT_INVALID",
            message: err.message
          });
          return;
        } else {
          request.userId = userObject.userId;

          // check if user exists
          const doesUserExist = await db.get().collection("user").findOne({ userId: request.userId });
          if (!doesUserExist) {
            response.status(200).json({
              status: "JWT_INVALID",
              message: "Your session has ended. Please login again."
            });
            return;
          }

          request.userName = doesUserExist.userName;
          request.userType = doesUserExist.userType;
          request.departmentId = doesUserExist?.departmentId;
          request.subDepartmentId = doesUserExist?.subDepartmentId;
          request.level = doesUserExist?.level;
          request.postId = doesUserExist?.postId;
          request.departmentName = doesUserExist?.departmentName;
          request.subDepartmentName = doesUserExist?.subDepartmentName;
          request.postName = doesUserExist?.postName;
          request.users = doesUserExist?.users
        }
        next();
      });
    } else {

      response.status(200).json({
        status: "JWT_INVALID",
        message: "Your session has ended. Please login again."
      });
      return;
    }
  } catch (error) {

    response.status(200).json({
      status: "JWT_INVALID",
      message: error.message
    });
    return;
  }
};

module.exports = authenticateUserJWT;