const mongoose = require('mongoose');
const Trip = require('../models/travlr'); // Register model
const Model = mongoose.model('trips');

// GET: /trips - lists all the trips
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsList = async (req, res) => {
    try {
        const q = await Model
            .find({}) // No filter, return all records
            .exec();

        // Uncomment the following line to show results of query
        // on the console
        // console.log(q);

        // An empty collection is still a valid list, so it returns 200 and []
        return res
            .status(200)
            .json(q);
    } catch (err) { // Database could not be queried
        console.error('tripsList failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to retrieve trips' });
    }
};

// GET: /trips/:tripCode - lists a single trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsFindByCode = async (req, res) => {
    try {
        const q = await Model
            .find({ 'code': req.params.tripCode }) // Return single record
            .exec();

        // Uncomment the following line to show results of query
        // on the console
        // console.log(q);

        if (!q.length) { // find() returns an empty array when nothing matches
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        return res // Return resulting trip
            .status(200)
            .json(q);
    } catch (err) { // Database could not be queried
        console.error('tripsFindByCode failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to retrieve trip' });
    }
};

// Mongoose raises these when the request body is missing a required
// field or holds a value it can't convert (a bad date, for example)
const isBadInput = (err) =>
    err.name === 'ValidationError' || err.name === 'CastError';

// POST: /trips - Adds a new Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsAddTrip = async (req, res) => {
    const newTrip = new Trip({
        code: req.body.code,
        name: req.body.name,
        length: req.body.length,
        start: req.body.start,
        resort: req.body.resort,
        perPerson: req.body.perPerson,
        image: req.body.image,
        description: req.body.description
    });

    try {
        const q = await newTrip.save();

        // Uncomment the following line to show results of operation
        // on the console
        // console.log(q);

        return res // Return new trip
            .status(201)
            .json(q);
    } catch (err) {
        if (isBadInput(err)) { // Request body failed validation
            return res
                .status(400)
                .json({ message: err.message });
        }
        console.error('tripsAddTrip failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to add trip' });
    }
};

// PUT: /trips/:tripCode - Updates a Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsUpdateTrip = async (req, res) => {
    // Uncomment for debugging
    // console.log(req.params);
    // console.log(req.body);

    try {
        const q = await Model
            .findOneAndUpdate(
                { 'code': req.params.tripCode },
                {
                    code: req.body.code,
                    name: req.body.name,
                    length: req.body.length,
                    start: req.body.start,
                    resort: req.body.resort,
                    perPerson: req.body.perPerson,
                    image: req.body.image,
                    description: req.body.description
                },
                {
                    returnDocument: 'after', // Respond with the updated trip
                    runValidators: true      // Reject blank required fields
                }
            )
            .exec();

        if (!q) { // No trip has that code
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        // Uncomment the following line to show results of operation
        // on the console
        // console.log(q);

        return res // Return resulting updated trip
            .status(200)
            .json(q);
    } catch (err) {
        if (isBadInput(err)) { // Request body failed validation
            return res
                .status(400)
                .json({ message: err.message });
        }
        console.error('tripsUpdateTrip failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to update trip' });
    }
};

// DELETE: /trips/:tripCode - Deletes a Trip
// Regardless of outcome, response must include HTTP status code
// and JSON message to the requesting client
const tripsDeleteTrip = async (req, res) => {
    try {
        const q = await Model
            .findOneAndDelete({ 'code': req.params.tripCode })
            .exec();

        if (!q) { // No trip has that code
            return res
                .status(404)
                .json({ message: 'Trip not found' });
        }

        return res // Return the trip that was removed
            .status(200)
            .json(q);
    } catch (err) {
        console.error('tripsDeleteTrip failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to delete trip' });
    }
};

module.exports = {
    tripsList,
    tripsFindByCode,
    tripsAddTrip,
    tripsUpdateTrip,
    tripsDeleteTrip
};
