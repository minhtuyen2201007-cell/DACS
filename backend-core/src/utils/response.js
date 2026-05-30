// Chuẩn hóa response API: { success, data, message, error }

export function sendSuccess(res, data = null, message = 'Thành công', statusCode = 200) {
  return res.status(statusCode).json({
    success: true,
    data,
    message,
    error: null,
  });
}

export function sendError(res, message = 'Có lỗi xảy ra', statusCode = 400, error = null) {
  return res.status(statusCode).json({
    success: false,
    data: null,
    message,
    error: error || message,
  });
}
