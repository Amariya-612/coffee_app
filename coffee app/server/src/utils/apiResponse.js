export const sendSuccess = (res, data = null, message = 'Success', statusCode = 200, meta = null) => {
  const payload = {
    success: true,
    message,
    data,
  };
  if (meta) payload.meta = meta;
  return res.status(statusCode).json(payload);
};

export const sendError = (res, message = 'Internal server error', statusCode = 500, details = null) => {
  const payload = {
    success: false,
    message,
  };
  if (details) payload.errors = details;
  return res.status(statusCode).json(payload);
};
