class ApiError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
        this.isOperational = true;

        // Automatically captures the stack trace
        Error.captureStackTrace(this, this.constructor);
    }
}

module.exports = ApiError;
