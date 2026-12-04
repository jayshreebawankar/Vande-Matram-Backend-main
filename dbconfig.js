const { MongoClient } = require("mongodb");
const dotenv = require("dotenv");
dotenv.config();

let connection = null;

const MongoDBClient = new MongoClient(process.env.DB_URL);
module.exports.connect = () => new Promise((resolve, reject) => {
    MongoDBClient.connect();
    const db = MongoDBClient.db('vandeMataram');
    resolve(db);
    connection = db;
});

module.exports.get = () => {
    if (!connection) {
        throw new Error('Call Connect First...');
    }
    return connection;
}

module.exports.close = () => {
    if (!connection) {
        throw new Error('Call Connect First...');
    }
    MongoDBClient.close();
}
