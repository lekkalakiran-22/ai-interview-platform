const express = require("express");
const router = express.Router();

const protect = require("../middleware/authMiddleware");
const { validateObjectIdParam } = require("../middleware/validators");
const { getHistory, getHistoryById } = require("../controllers/historyController");

router.get("/", protect, getHistory);
router.get("/:id", protect, validateObjectIdParam("id"), getHistoryById);

module.exports = router;