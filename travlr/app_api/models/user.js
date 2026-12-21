const mongoose = require('mongoose');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');

// Password hashing settings, shared by setPassword and validPassword so
// both produce the same hash. The guide uses 1000 iterations; 210,000 is
// the OWASP recommendation for PBKDF2 with SHA-512.
const ITERATIONS = 210000;
const KEY_LENGTH = 64;
const DIGEST = 'sha512';

const userSchema = new mongoose.Schema({
    email: {
        type: String,
        unique: true,
        required: true
    },
    name: {
        type: String,
        required: true
    },
    hash: String,
    salt: String
});

// Method to set the password on this record.
userSchema.methods.setPassword = function(password) {
    this.salt = crypto.randomBytes(16).toString('hex');
    this.hash = crypto.pbkdf2Sync(password, this.salt,
        ITERATIONS, KEY_LENGTH, DIGEST).toString('hex');
};

// Method to compare entered password against stored hash
userSchema.methods.validPassword = function(password) {
    if (!this.hash || !this.salt) { // No password was ever set
        return false;
    }
    const hash = crypto.pbkdf2Sync(password, this.salt,
        ITERATIONS, KEY_LENGTH, DIGEST);
    const stored = Buffer.from(this.hash, 'hex');
    // timingSafeEqual takes the same time whether or not the hashes match,
    // so response timing can't hint at how close a guess was
    return stored.length === hash.length &&
        crypto.timingSafeEqual(hash, stored);
};

// Method to generate a JSON Web Token for the current record
userSchema.methods.generateJWT = function() {
    return jwt.sign(
        { // Payload for our JSON Web Token
            _id: this._id,
            email: this.email,
            name: this.name,
        },
        process.env.JWT_SECRET, // SECRET stored in .env file
        { expiresIn: '1h' });   // Token expires an hour from creation
};

const User = mongoose.model('users', userSchema);
module.exports = User;
