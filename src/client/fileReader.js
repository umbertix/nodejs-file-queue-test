const fs = require("fs");
const readline = require("readline");
const logger = require("../logger");

/**
 * Reads a file line by line using a read stream and sends each line as a message to a queue Service.
 *
 * @param {string} filePath - The path to the file to be read.
 * @param {object} queueService - The queue service that will receive the file contents.
 * @returns {Promise<void>}
 * @throws {Error}
 */
async function readFileStream(filePath, queueService) {
  try {
    let processedLineNumber = 0;
    await queueService.init();
    const latestReadLineCount = await queueService.getReadLineCount();
    if (latestReadLineCount > 0) {
      logger.debug(`Resuming from line number: ${latestReadLineCount}`);
    }
    logger.debug(`Reading file: ${filePath}`);

    const fileStream = fs.createReadStream(filePath);
    const rl = readline.createInterface({
      input: fileStream,
      crlfDelay: Infinity,
    });

    for await (const line of rl) {
      // Only send the line if it is beyond the last read line count
      // TODO: Start reading directly from the latest read line count instead of beggining of file, need hashing to ensure is the same content
      if (
        latestReadLineCount === 0 ||
        processedLineNumber >= latestReadLineCount
      ) {
        try {
          logger.debug(`Sending line ${processedLineNumber}`);
          await queueService.sendMessage(line);
        } catch (error) {
          logger.error("Error sending message to Redis:", error);
          throw new Error(
            `Error processing line number ${processedLineNumber} in file: ${filePath}`,
          );
        }
      }
      processedLineNumber++;
      queueService
        .setReadLineCount(processedLineNumber)
        .catch((error) =>
          logger.error(`Error setting line count: ${error.message}`),
        );
    }

    logger.info(
      `Finished reading file: ${filePath}. Total lines processed: ${processedLineNumber}`,
    );
    await queueService.markImportComplete(filePath);
  } catch (error) {
    throw new Error(`Error reading file: ${error.message}`);
  }
}

module.exports = { readFileStream };
