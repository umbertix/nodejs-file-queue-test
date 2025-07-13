require('./otel'); // Add this as the first line

const express = require('express');
const { readFileStream } = require('./client/fileReader');
const { writeFile } = require('./client/fileWriter');
const config = require('./config/config');
const logger = require('./logger');
const path = require('path');
// TODO: Implement some upload of files or an external service like AWS S3 to handle file uploads
const inputFilePath = path.resolve(__dirname, config.inputFilePath);
const outputFilePath = config.outputFilePath;

const RedisQueueService = require('./service/redisQueueService');

/** 
 *  Creates an Express application with routes for importing and exporting files to/from a queue.
 *  @param {object} queueService - An instance of a queue service that implements the required methods.
 *  @returns {object} - The Express application instance.
 **/
function createApp(queueService) {
    const app = express();

    // Landing page route
    app.get('/', (req, res) => {
        res.send(`
            <h1>Welcome to the Queue Service App</h1>
            <ul>
                <li><a href="/import">Import File to Queue</a></li>
                <li><a href="/export">Export Queue to File</a></li>
            </ul>
        `);
    });

    app.get('/import', async (req, res) => {
        try {
            logger.debug(`Starting file processing...${inputFilePath}`);
            await readFileStream(inputFilePath, queueService);
            logger.debug(`File processed successfully`);
            res.json({ message: 'File processing completed successfully.' });
        } catch (error) {
            logger.error('Error processing file:', error);
            res.status(500).json({ error: error.message });
        }
    });

    app.get('/export', async (req, res) => {
        try {
            logger.debug(`Starting file processing...${inputFilePath}`);
            await writeFile(inputFilePath, queueService);
            res.json({ message: 'File processing completed successfully.' });
        } catch (error) {
            logger.error('Error processing file:', error);
            res.status(500).json({ error: error.message });
        }
    });

    return app;
}

// Only start the server if this file is run directly
if (require.main === module) {
    const port = process.env.PORT || 3000;
    const queueService = new RedisQueueService(config.inputFilePath);
    const app = createApp(queueService);
    app.listen(port, () => {
        logger.debug(`Express app listening at http://localhost:${port}`);
    });
}

module.exports = createApp;