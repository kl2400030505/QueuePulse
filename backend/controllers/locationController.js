
const Location = require("../models/Location");

// Get all active locations
const getLocations = async (req, res) => {
    try {
        const locations = await Location.find({ isActive: true });

        res.status(200).json({
            success: true,
            count: locations.length,
            data: locations
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

// Add a new location
const createLocation = async (req, res) => {
    try {
        const { name, category, address } = req.body;

        if (!name || !category || !address) {
            return res.status(400).json({
                success: false,
                message: "Please provide name, category and address"
            });
        }

        const location = await Location.create({
            name,
            category,
            address
        });

        res.status(201).json({
            success: true,
            data: location
        });

    } catch (error) {
        res.status(500).json({
            success: false,
            message: error.message
        });
    }
};

module.exports = {
    getLocations,
    createLocation
};
