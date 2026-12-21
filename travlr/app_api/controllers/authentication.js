const passport = require('passport');
const User = require('../models/user');

// POST: /register - Creates a user and returns a JWT for them
const register = async (req, res) => {
    // Validate message to insure that all parameters are present
    if (!req.body.name || !req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ "message": "All fields required" });
    }

    const user = new User({
        name: req.body.name,    // Set User name
        email: req.body.email   // Set e-mail address
    });
    user.setPassword(req.body.password); // Set user password

    try {
        await user.save();

        // Return new user token, in the same { token } shape as /login
        const token = user.generateJWT();
        return res
            .status(200)
            .json({ token });
    } catch (err) {
        if (err.code === 11000) { // Unique index: email already used
            return res
                .status(409)
                .json({ message: 'Email is already registered' });
        }
        if (err.name === 'ValidationError') { // Bad field value
            return res
                .status(400)
                .json({ message: err.message });
        }
        console.error('register failed: ', err.message);
        return res
            .status(500)
            .json({ message: 'Unable to register user' });
    }
};

// POST: /login - Checks email and password, returns a JWT
const login = (req, res) => {
    // Validate message to ensure that email and password are present.
    if (!req.body.email || !req.body.password) {
        return res
            .status(400)
            .json({ "message": "All fields required" });
    }

    // Delegate authentication to passport module
    passport.authenticate('local', (err, user, info) => {
        if (err) {
            // Error in Authentication Process (a database failure)
            console.error('login failed: ', err.message);
            return res
                .status(500)
                .json({ message: 'Unable to log in' });
        }

        if (user) { // Auth succeeded - generate JWT and return to caller
            const token = user.generateJWT();
            res
                .status(200)
                .json({ token });
        } else { // Auth failed return error
            res
                .status(401)
                .json(info);
        }
    })(req, res);
};

// Export methods that drive endpoints.
module.exports = {
    register,
    login
};
