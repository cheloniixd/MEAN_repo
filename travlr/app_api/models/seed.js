// Bring in the DB connection and the Trip schema
const Mongoose = require('./db');
const Trip = require('./travlr');

// Read seed data from json file
var fs = require('fs');
var trips = JSON.parse(fs.readFileSync('./data/trips.json', 'utf8'));

// delete any existing records, then insert seed data
const seedDB = async () => {
    await Trip.deleteMany({});
    await Trip.insertMany(trips);
    await Trip.init(); // wait for the code and name indexes to be built
};

// Retrieve the trips from the database and show them as JSON
const showTrips = async () => {
    const saved = await Trip.find({}).lean().exec();
    console.log(JSON.stringify(saved, null, 2));
    console.log(`${saved.length} trips in the database`);
};

// Close the MongoDB connection and exit
seedDB().then(showTrips).then(async () => {
    await Mongoose.connection.close();
    process.exit(0);
}).catch((err) => {
    console.error('Seeding failed: ', err.message);
    process.exit(1);
});
