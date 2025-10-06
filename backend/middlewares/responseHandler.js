export const responseHandler = (req, res, next) => {
  res.success = (
    data = null,
    message = "Success",
    statusCode = 200,
    action = null
  ) => {
    return res
      .status(statusCode)
      .json({ success: true, statusCode, message, data, error: null, action });
  };

  res.error = (
    statusCode = 500,
    message = "Something went wrong",
    error = null,
    action = null
  ) => {
    return res
      .status(statusCode)
      .json({ success: false, statusCode, message, data: null, error, action });
  };

  next();
};
