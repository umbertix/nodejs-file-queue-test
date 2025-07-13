class QueueService {
  /** eslint-ignore-next */
  async sendMessage(message) {
    throw new Error(`sendMessage() must be implemented {message: ${message}}`);
  }

  async receiveMessage() {
    throw new Error("receiveMessage() must be implemented");
  }

  async init() {
    throw new Error("init() must be implemented");
  }

  async clearQueue() {
    throw new Error("clearQueue() must be implemented");
  }

  async setReadLineCount() {
    throw new Error("setReadLineCount() must be implemented");
  }

  async getReadLineCount() {
    throw new Error("getReadLineCount() must be implemented");
  }

  async markImportComplete() {
    throw new Error("markImportComplete() must be implemented");
  }

  async getLastWrittenLine() {
    throw new Error("getLastWrittenLine() must be implemented");
  }

  async setLastWrittenLine() {
    throw new Error("setLastWrittenLine() must be implemented");
  }
}

module.exports = QueueService;
