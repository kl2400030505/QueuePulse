
const mongoose = require("mongoose");

const queueReportSchema = new mongoose.Schema(
    {
        location: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "Location",
            required: true
        },

        peopleWaiting: {
            type: Number,
            required: true,
            min: 0
        },

        estimatedWaitMinutes: {
            type: Number,
            required: true,
            min: 0
        },

        status: {
            type: String,
            enum: ["Active", "Reviewed", "Rejected"],
            default: "Active"
        }
    },
    {
        timestamps: true
    }
);

module.exports = mongoose.model("QueueReport", queueReportSchema);
