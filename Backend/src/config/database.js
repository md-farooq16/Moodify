const mongoose = require("mongoose");

function connectToDB() {
    mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("Connected to the DataBase..!");
    })
    .catch(err => {
        console.log("Error connecting to the DB", err);
    });
}

module.exports = connectToDB;