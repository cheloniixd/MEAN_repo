const express = require('express'); // Express app
const router = express.Router();    // Router logic
const jwt = require('jsonwebtoken'); // Enable JSON Web Tokens

// This is where we import the controllers we will route
const tripsController = require('../controllers/trips');
const authController = require('../controllers/authentication');

// Method to authenticate our JWT
// Runs before the controllers that change data. Only a request carrying a
// valid, unexpired token reaches the controller; anything else gets a 401.
function authenticateJWT(req, res, next) {
    // console.log('In Middleware');

    const authHeader = req.headers['authorization'];
    // console.log('Auth Header: ' + authHeader);

    if (authHeader == null) {
        console.log('Auth Header Required but NOT PRESENT!');
        return res
            .status(401)
            .json({ message: 'Authorization header required' });
    }

    // Expect "Bearer <token>"
    const [scheme, token] = authHeader.split(' ');
    if (scheme !== 'Bearer' || !token) {
        console.log('Malformed Auth Header');
        return res
            .status(401)
            .json({ message: 'Bearer token required' });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, verified) => {
        if (err) {
            console.log('Token Validation Error: ' + err.message);
            return res
                .status(401)
                .json({ message: 'Token Validation Error!' });
        }
        req.auth = verified; // Set the auth param to the decoded object
        next(); // Continue to the controller only when the token is valid
    });
}

// define route for registration endpoint
router
    .route('/register')
    .post(authController.register);

// define route for login endpoint
router
    .route('/login')
    .post(authController.login);

// define route for our trips endpoint
router
    .route('/trips')
    .get(tripsController.tripsList)                      // GET Method routes tripsList
    .post(authenticateJWT, tripsController.tripsAddTrip); // POST Method adds a Trip

// Single-trip routes - require the tripCode parameter
router
    .route('/trips/:tripCode')
    .get(tripsController.tripsFindByCode)                      // GET Method routes tripsFindByCode
    .put(authenticateJWT, tripsController.tripsUpdateTrip)     // PUT Method updates a Trip
    .delete(authenticateJWT, tripsController.tripsDeleteTrip); // DELETE Method removes a Trip

module.exports = router;
