
const express = require("express");

const router = express.Router();

const {
    createQueueReport,
    getQueueReports
} = require("../controllers/queueReportController");

// Submit queue report
router.post("/", createQueueReport);

// Get reports for a particular location
router.get("/:locationId", getQueueReports);

module.exports = router;
