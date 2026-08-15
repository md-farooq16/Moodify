const dns = require("dns");
try {
    dns.setServers(["8.8.8.8", "8.8.4.4"]);
} catch (e) {
    // ignore in environments where not supported
}

const mongoose = require("mongoose");

let isConnected = false;

async function connectToDB() {
    if (isConnected && mongoose.connection.readyState === 1) {
        return;
    }
    try {
        await mongoose.connect(process.env.MONGO_URI);
        isConnected = true;
        console.log("Connected to the DataBase..!");
    } catch (err) {
        console.log("Error connecting to the DB", err);
        throw err;
    }
}

module.exports = connectToDB;