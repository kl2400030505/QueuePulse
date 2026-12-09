
const express = require("express");

const router = express.Router();

const {
    getLocations,
    createLocation
} = require("../controllers/locationController");

// GET all locations
router.get("/", getLocations);

// POST a new location
router.post("/", createLocation);

module.exports = router;
