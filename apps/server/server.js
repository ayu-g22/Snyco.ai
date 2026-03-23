const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({
    path: './.env'
});

process.on('uncaughtException', err => {
    console.log('UNCAUGHT EXCEPTION!!! shutting down...');
    console.log(err.name, err.message);
    process.exit(1);
});

const app = require('./app');
const database = process.env.DATABASE.replace('<PASSWORD>', process.env.DATABASE_PASSWORD);
// const database = "mongodb://127.0.0.1:27017/stealthDB";

// Connect the database
mongoose.connect(database).then(con => {
    console.log('DB connection Successfully!');
}).catch(err => {
    console.error('DB connection failed:', err.message);
    console.log('Starting server anyway to allow auth testing...');
});

// Start the server
const port = process.env.PORT;
const server = app.listen(port, () => {
    console.log(`Server running on ${port}`);
});

process.on("unhandledRejection", err => {
    console.log("UNHANDLED REJECTION!!! shutting down ...");
    console.log(err);

    server.close(() => {
        process.exit(1);
    });
});