const dns = require('dns');
try {
  dns.setServers(['8.8.8.8', '8.8.4.4']);
} catch (e) {}

const app = require('../src/app');
const connectToDB = require('../src/config/database');

module.exports = async (req, res) => {
  try {
    await connectToDB();
  } catch (err) {
    console.error('Serverless DB connection error:', err);
  }
  return app(req, res);
};
