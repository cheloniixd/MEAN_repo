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

module.exports = {
    tripsList,
    tripsFindByCode
};
