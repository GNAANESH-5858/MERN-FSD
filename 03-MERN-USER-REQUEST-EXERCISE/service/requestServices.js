const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const AppError = require("../utils/appError");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const USER_FIELDS = "name email role";
const REVIEWER_FIELDS = "name email";

const assertValidRequestId = (id) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid request id", 400);
  }
};

const findRequestOrFail = async (id) => {
  assertValidRequestId(id);
  const request = await Request.findById(id);
  if (!request) {
    throw new AppError("Request not found", 404);
  }
  return request;
};

const assertOwner = (request, requester) => {
  if (!request.user.equals(requester._id)) {
    throw new AppError("Access denied: only the owner can edit or cancel this request", 403);
  }
};

const assertPending = (request) => {
  if (request.status !== "PENDING") {
    throw new AppError(`Request is already ${request.status} and cannot be changed`, 409);
  }
};

const pickEditableFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (Object.prototype.hasOwnProperty.call(body, field)) {
      data[field] = body[field];
    }
  });
  return data;
};

const createRequest = async (userId, body) => {
  const request = new Request({ ...pickEditableFields(body), user: userId });
  await request.save();
  return request;
};

const getMyRequests = async (userId) => {
  return Request.find({ user: userId }).sort({ createdAt: -1 });
};

const getAllRequests = async () => {
  return Request.find()
    .populate("user", USER_FIELDS)
    .populate("reviewedBy", REVIEWER_FIELDS)
    .sort({ createdAt: -1 });
};

const getRequestById = async (id, requester) => {
  assertValidRequestId(id);
  const request = await Request.findById(id)
    .populate("user", USER_FIELDS)
    .populate("reviewedBy", REVIEWER_FIELDS);
  if (!request) {
    throw new AppError("Request not found", 404);
  }

  const ownerId = request.user ? request.user._id : null;
  if (requester.role !== "ADMIN" && !(ownerId && ownerId.equals(requester._id))) {
    throw new AppError("Access denied: you can only access your own requests", 403);
  }
  return request;
};

const updateRequest = async (id, body, requester) => {
  const request = await findRequestOrFail(id);
  assertOwner(request, requester);
  assertPending(request);

  const keys = Object.keys(body);
  if (keys.some((key) => !EDITABLE_FIELDS.includes(key))) {
    throw new AppError("Only loanType, amount, tenureMonths and purpose can be edited", 400);
  }
  if (keys.length === 0) {
    throw new AppError("No fields provided to update", 400);
  }

  keys.forEach((key) => {
    request[key] = body[key];
  });
  await request.save();
  return request;
};

const cancelRequest = async (id, requester) => {
  const request = await findRequestOrFail(id);
  assertOwner(request, requester);
  assertPending(request);

  request.status = "CANCELLED";
  await request.save();
  return request;
};

const decideRequest = async (id, body, admin) => {
  const request = await findRequestOrFail(id);
  assertPending(request);

  const { status, remarks } = body;
  if (status !== "APPROVED" && status !== "REJECTED") {
    throw new AppError("Status must be APPROVED or REJECTED", 400);
  }

  const hasRemarks = remarks !== undefined && remarks !== null && String(remarks).trim() !== "";
  if (status === "REJECTED" && !hasRemarks) {
    throw new AppError("Remarks are required when rejecting a request", 400);
  }

  request.status = status;
  request.reviewedBy = admin._id;
  request.reviewedAt = new Date();
  if (hasRemarks) {
    request.remarks = String(remarks);
  }

  await request.save();
  return request;
};

const getRequestsByUser = async (userId) => {
  return Request.find({ user: userId }).sort({ createdAt: -1 });
};

const deleteRequestsByUser = async (userId) => {
  const result = await Request.deleteMany({ user: userId });
  return result.deletedCount;
};

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateRequest,
  cancelRequest,
  decideRequest,
  getRequestsByUser,
  deleteRequestsByUser,
};
