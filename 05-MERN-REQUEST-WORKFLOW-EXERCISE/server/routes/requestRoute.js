const express = require("express");
const {
  createRequest,
  getMyRequests,
  getAllRequests,
  getRequestById,
  updateDraft,
  submitDraft,
  discardDraft,
  cancelRequest,
  decideRequest,
} = require("../controller/requestController");
const { protect, authorizeRoles } = require("../middleware/authMiddleware");

const router = express.Router();

router.post("/", protect, authorizeRoles("USER"), createRequest);
router.get("/my", protect, authorizeRoles("USER"), getMyRequests);
router.get("/", protect, authorizeRoles("ADMIN"), getAllRequests);
router.get("/:id", protect, getRequestById);
router.patch("/:id/submit", protect, submitDraft);
router.patch("/:id/cancel", protect, cancelRequest);
router.patch("/:id/status", protect, authorizeRoles("ADMIN"), decideRequest);
router.patch("/:id", protect, updateDraft);
router.delete("/:id", protect, discardDraft);

module.exports = router;
