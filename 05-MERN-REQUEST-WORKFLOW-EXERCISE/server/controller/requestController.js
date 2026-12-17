const requestServices = require("../service/requestServices");

const readBody = (req) =>
  req.body && typeof req.body === "object" && !Array.isArray(req.body) ? req.body : {};

const sendRequest = (res, status, message, data) => {
  res.status(status).json({ success: true, message, data });
};

const sendList = (res, data) => {
  res.status(200).json({
    success: true,
    message: "Requests fetched successfully",
    count: data.length,
    data,
  });
};

const createRequest = async (req, res, next) => {
  try {
    const request = await requestServices.createRequest(req.user._id, readBody(req));
    sendRequest(res, 201, "Draft created successfully", request);
  } catch (error) {
    next(error);
  }
};

const getMyRequests = async (req, res, next) => {
  try {
    sendList(res, await requestServices.getMyRequests(req.user._id));
  } catch (error) {
    next(error);
  }
};

const getAllRequests = async (req, res, next) => {
  try {
    sendList(res, await requestServices.getAllRequests());
  } catch (error) {
    next(error);
  }
};

const getRequestById = async (req, res, next) => {
  try {
    const request = await requestServices.getRequestById(req.params.id, req.user);
    sendRequest(res, 200, "Request fetched successfully", request);
  } catch (error) {
    next(error);
  }
};

const updateDraft = async (req, res, next) => {
  try {
    const request = await requestServices.updateDraft(req.params.id, readBody(req), req.user);
    sendRequest(res, 200, "Draft updated successfully", request);
  } catch (error) {
    next(error);
  }
};

const submitDraft = async (req, res, next) => {
  try {
    const request = await requestServices.submitDraft(req.params.id, req.user);
    sendRequest(res, 200, "Request submitted successfully", request);
  } catch (error) {
    next(error);
  }
};

const discardDraft = async (req, res, next) => {
  try {
    const request = await requestServices.discardDraft(req.params.id, req.user);
    sendRequest(res, 200, "Draft discarded successfully", { _id: request._id });
  } catch (error) {
    next(error);
  }
};

const cancelRequest = async (req, res, next) => {
  try {
    const request = await requestServices.cancelRequest(req.params.id, req.user);
    sendRequest(res, 200, "Request cancelled successfully", request);
  } catch (error) {
    next(error);
  }
};

const decideRequest = async (req, res, next) => {
  try {
    const request = await requestServices.decideRequest(req.params.id, readBody(req), req.user);
    const action = request.status === "APPROVED" ? "approved" : "rejected";
    sendRequest(res, 200, `Request ${action} successfully`, request);
  } catch (error) {
    next(error);
  }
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
