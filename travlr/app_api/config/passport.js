const passport = require('passport');
const LocalStrategy = require('passport-local').Strategy;
const User = require('../models/user');

passport.use(new LocalStrategy(
    {
        usernameField: 'email',
    },
    async (username, password, done) => {
        // A database error is handed to passport instead of being thrown,
        // which would crash the server (Express 4 doesn't catch async errors)
        try {
            const q = await User.findOne({ email: username }).exec();
            if (!q) {
                return done(null, false, {
                    message: 'Incorrect username.',
                });
            }
            if (!q.validPassword(password)) {
                return done(null, false, {
                    message: 'Incorrect password.',
                });
            }
            return done(null, q);
        } catch (err) {
            return done(err);
        }
    }
));
