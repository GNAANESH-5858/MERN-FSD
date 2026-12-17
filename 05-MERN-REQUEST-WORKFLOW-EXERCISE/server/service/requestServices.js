const mongoose = require("mongoose");
const Request = require("../model/requestSchema");
const AppError = require("../utils/appError");

const EDITABLE_FIELDS = ["loanType", "amount", "tenureMonths", "purpose"];
const USER_FIELDS = "name email role";
const REVIEWER_FIELDS = "name email";
const NOT_DELETED = { isDeleted: { $ne: true } };
const OWNER_ONLY_MESSAGE = "Access denied: only the owner can edit, submit, cancel or discard this request";

const hasKey = (body, key) => Object.prototype.hasOwnProperty.call(body, key);

const getOwnerId = (request) =>
  request.user && request.user._id ? request.user._id : request.user;

const findVisibleRequest = async (id, requester, { populate = false } = {}) => {
  if (!mongoose.isObjectIdOrHexString(id)) {
    throw new AppError("Invalid request id", 400);
  }

  let query = Request.findOne({ _id: id, ...NOT_DELETED });
  if (populate) {
    query = query.populate("user", USER_FIELDS).populate("reviewedBy", REVIEWER_FIELDS);
  }

  const request = await query;
  if (!request) {
    throw new AppError("Request not found", 404);
  }
  if (requester.role === "ADMIN" && request.status === "DRAFT") {
    throw new AppError("Request not found", 404);
  }
  return request;
};

const isOwner = (request, requester) => {
  const ownerId = getOwnerId(request);
  return Boolean(ownerId) && ownerId.toString() === requester._id.toString();
};

const assertOwner = (request, requester) => {
  if (!isOwner(request, requester)) {
    throw new AppError(OWNER_ONLY_MESSAGE, 403);
  }
};

const assertStatus = (request, expected, message) => {
  if (request.status !== expected) {
    throw new AppError(message, 409);
  }
};

const pickEditableFields = (body) => {
  const data = {};
  EDITABLE_FIELDS.forEach((field) => {
    if (hasKey(body, field)) {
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
  return Request.find({ user: userId, ...NOT_DELETED }).sort({ createdAt: -1 });
};

const getAllRequests = async () => {
  return Request.find({ status: { $ne: "DRAFT" }, ...NOT_DELETED })
    .populate("user", USER_FIELDS)
    .populate("reviewedBy", REVIEWER_FIELDS)
    .sort({ createdAt: -1 });
};

const getRequestById = async (id, requester) => {
  const request = await findVisibleRequest(id, requester, { populate: true });
  if (requester.role !== "ADMIN" && !isOwner(request, requester)) {
    throw new AppError("Access denied: you can only access your own requests", 403);
  }
  return request;
};

const updateDraft = async (id, body, requester) => {
  const request = await findVisibleRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be edited");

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

const submitDraft = async (id, requester) => {
  const request = await findVisibleRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be submitted");

  request.status = "PENDING";
  request.submittedAt = new Date();
  await request.save();
  return request;
};

const discardDraft = async (id, requester) => {
  const request = await findVisibleRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "DRAFT", "Only DRAFT requests can be discarded");

  request.isDeleted = true;
  request.deletedAt = new Date();
  await request.save();
  return request;
};

const cancelRequest = async (id, requester) => {
  const request = await findVisibleRequest(id, requester);
  assertOwner(request, requester);
  assertStatus(request, "PENDING", "Only PENDING requests can be cancelled");

  request.status = "CANCELLED";
  await request.save();
  return request;
};

const decideRequest = async (id, body, admin) => {
  const request = await findVisibleRequest(id, admin);
  assertStatus(request, "PENDING", "Only PENDING requests can be approved or rejected");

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

module.exports = {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
};
