const express = require('express');
const cors = require("cors");
const dotenv = require("dotenv");
const StartServer = require("./server");
const cluster = require('cluster');
const cpus = require('os').cpus;
dotenv.config();


if (cluster.isPrimary) {
    let numWorkers = cpus().length - 2;

    console.log('Master cluster setting up ' + numWorkers + ' workers...');

    for (var i = 0; i < numWorkers; i++) {
        cluster.fork();
    }

    cluster.on('online', function (worker) {
        console.log('Worker ' + worker.process.pid + ' is online');
    });

    cluster.on('exit', function (worker, code, signal) {
        console.log('Worker ' + worker.process.pid + ' died with code: ' + code + ', and signal: ' + signal);
        console.log('Starting a new worker');
        cluster.fork();
    });

} else {
    StartServer();
}
