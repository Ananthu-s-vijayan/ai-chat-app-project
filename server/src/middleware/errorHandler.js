const errorHandler = (error, req, res, next) => {
  console.error("API Error:", error);

  const statusCode = error.statusCode || 500;

  return res.status(statusCode).json({
    success: false,
    message: statusCode === 500 ? "Internal server error" : error.message,
  });
};

export default errorHandler;
