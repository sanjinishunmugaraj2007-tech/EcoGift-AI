const errorHandler = (err, req, res, next) => {
  let statusCode = err.statusCode || 500;
  let message = err.message || 'An unexpected error occurred.';

  if (err.name === 'CastError') {
    statusCode = 400;
    message = 'Invalid identifier provided.';
  } else if (err.code === 11000) {
    statusCode = 409;
    const duplicateField = Object.keys(err.keyValue || {})[0] || 'field';
    message = `An entry with this ${duplicateField} already exists.`;
  } else if (err.name === 'ValidationError') {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((e) => e.message)
      .join('. ');
  } else if (err.code === 'LIMIT_FILE_SIZE') {
    statusCode = 400;
    message = 'Uploaded file exceeds the 5 MB size limit.';
  }

  if (statusCode >= 500) {
    console.error('[ServerError]', err);
    message = 'Something went wrong while processing your request. Please try again.';
  }

  res.status(statusCode).json({
    success: false,
    message,
    ...(err.details ? { details: err.details } : {}),
  });
};

module.exports = errorHandler;
