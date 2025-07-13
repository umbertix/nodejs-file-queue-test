const { createClient } = require("redis");
const QueueService = require("../interface/queueService");
const logger = require("../logger");

class RedisQueueService extends QueueService {
  constructor(queueName = "defaultQueue", redisUrl = "redis://localhost:6379") {
    super();
    this.queueName = queueName;
    this.countKey = `count:${queueName}`;
    this.completeKey = `complete:${queueName}`;
    this.client = createClient({ url: redisUrl });
    this.client.connect();
  }

  async sendMessage(message) {
    await this.client.rPush(this.queueName, message);
  }

  async receiveMessage() {
    return await this.client.lPop(this.queueName);
  }

  async clearQueue() {
    await this.client.del(this.queueName);
  }

  async init() {
    try {
      await this.client.ping();
      logger.debug(`Connected to Redis at ${this.client.options.url}`);

      const exists = await this.client.exists(this.queueName);
      if (!exists) {
        logger.debug(
          `Queue ${this.queueName} does not exist. Initializing queue and counter...`,
        );
        await this.client.rPush(this.queueName, "");
        await this.client.set(this.countKey, 0);
        await this.client.set(this.completeKey, 0);
      }
    } catch (error) {
      logger.error("Failed to connect to Redis:", error);
      throw error;
    }
  }

  async setReadLineCount(lineNumber) {
    await this.client.set(this.countKey, lineNumber);
    logger.debug(`Line count for ${this.queueName} set to ${lineNumber}`);
  }

  async getReadLineCount() {
    return await this.client.get(this.countKey);
  }

  async markImportComplete() {
    logger.info(
      `Import complete for queue ${this.queueName}. Marking as complete.`,
    );
    await this.client.set(this.completeKey, 1);
  }
}

module.exports = RedisQueueService;
