const fs = require("fs").promises;
const path = require("path");
const logger = require("../logger");

/**
 * Writes lines from the queue service to a file.
 * Keeps track of the last written line index in Redis (using a key).
 * @param {string} outputFilePath - The file to write to.
 * @param {object} queueService - The queue service instance (must implement receiveMessage and setLastWrittenLine).
 */
async function writeFile(outputFilePath, queueService) {
  try {
    // Ensure the output directory exists
    const dir = path.dirname(outputFilePath);
    await fs.mkdir(dir, { recursive: true });

    logger.info(`Starting to write file: ${outputFilePath}`);
    let line;
    let lineNumber = 0;

    let lastWrittenLine = 0;
    if (queueService.getLastWrittenLine) {
      lastWrittenLine = (await queueService.getLastWrittenLine()) || 0;
    }

    const writeStream = fs.createWriteStream(outputFilePath);
    // Read messages from the queue until empty
    while ((line = await queueService.receiveMessage()) !== null) {
      // Only write lines that haven't been written yet
      if (lineNumber >= lastWrittenLine) {
        logger.debbug(`Writing line ${lineNumber}`);
        writeStream.write(line + "\n");

        await queueService.setLastWrittenLine(lineNumber);
      }
      lineNumber++;
    }

    writeStream.close();
    logger.info(
      `File written successfully to ${outputFilePath}. Total lines written: ${lineNumber}`,
    );
  } catch (error) {
    logger.error(`Error writing file: ${error.message}`);
    throw new Error(`Error writing file: ${error.message}`);
  }
}

module.exports = { writeFile };
