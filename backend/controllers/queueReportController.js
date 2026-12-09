
const QueueReport = require("../models/QueueReport");
const Location = require("../models/Location");

// Submit a new queue report
const createQueueReport = async (req, res) => {
    try {
        const {
            location,
            peopleWaiting,
            estimatedWaitMinutes
        } = req.body;

        if (
            !location ||
            peopleWaiting === undefined ||
            estimatedWaitMinutes === undefined
        ) {
            return res.status(400).json({
                success: false,
                message: "Please provide all queue details"
            });
        }

        if (
            !Number.isInteger(Number(peopleWaiting)) ||
            Number(peopleWaiting) < 0 ||
            !Number.isInteger(Number(estimatedWaitMinutes)) ||
            Number(estimatedWaitMinutes) < 0
        ) {
            return res.status(400).json({
                success: false,
                message: "Queue values must be non-negative whole numbers"
            });
        }

        const existingLocation = await Location.findById(location);

        if (!existingLocation || !existingLocation.isActive) {
            return res.status(404).json({
                success: false,
                message: "Location not found or inactive"
            });
        }

        const report = await QueueReport.create({
            location,
            peopleWaiting: Number(peopleWaiting),
            estimatedWaitMinutes: Number(estimatedWaitMinutes)
        });

        res.status(201).json({
            success: true,
            message: "Queue report submitted successfully",
            data: report
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Get recent reports for a location
const getQueueReports = async (req, res) => {
    try {
        const reports = await QueueReport.find({
            location: req.params.locationId,
            status: "Active",
            createdAt: { $gte: new Date(Date.now() - 30 * 60 * 1000) }
        })
            .sort({ createdAt: -1 })
            .populate("location", "name category address");

        const total = reports.length;

        const averageWaitTime = total
            ? Math.round(
                reports.reduce(
                    (sum, report) => sum + report.estimatedWaitMinutes, 0
                ) / total
            )
            : 0;

        const averagePeople = total
            ? Math.round(
                reports.reduce(
                    (sum, report) => sum + report.peopleWaiting, 0
                ) / total
            )
            : 0;

        const crowdLevel =
            averagePeople <= 5 ? "Low" :
            averagePeople <= 15 ? "Medium" : "High";

        res.status(200).json({
            success: true,
            locationId: req.params.locationId,
            reportCount: total,
            averagePeople,
            averageWaitTime,
            crowdLevel,
            data: reports
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    createQueueReport,
    getQueueReports
};
