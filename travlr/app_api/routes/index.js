const express = require('express'); // Express app
const router = express.Router();    // Router logic

// This is where we import the controllers we will route
const tripsController = require('../controllers/trips');

// define route for our trips endpoint
router
    .route('/trips')
    .get(tripsController.tripsList)     // GET Method routes tripsList
    .post(tripsController.tripsAddTrip); // POST Method adds a Trip

// Single-trip routes - require the tripCode parameter
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)    // GET Method routes tripsFindByCode
    .put(tripsController.tripsUpdateTrip)    // PUT Method updates a Trip
    .delete(tripsController.tripsDeleteTrip); // DELETE Method removes a Trip

module.exports = router;
