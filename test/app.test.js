const request = require('supertest');
const path = require('path');
const fs = require('fs');
const createApp = require('../src/app');

// Mock QueueService
class MockQueueService {
    constructor() {
        this.messages = [];
    }
    async init() {}
    async getReadLineCount() { return 0; }
    async sendMessage(msg) { this.messages.push(msg); }
    async setReadLineCount() {}
    async markImportComplete() {}
}

describe('Express /import route', () => {
    let app;
    let queueService;
    const testFilePath = path.join(__dirname, 'testImport.txt');

    beforeAll(() => {
        fs.writeFileSync(testFilePath, 'Alpha\nBeta\nGamma\n');
    });

    afterAll(() => {
        fs.unlinkSync(testFilePath);
    });

    it('should import file lines into the queue', async () => {
        queueService = new MockQueueService();
        // Patch the config to use our test file path
        jest.mock('../src/config/config', () => ({
            inputFilePath: 'testImport.txt',
            outputFilePath: 'output.txt',
            redis: { host: 'localhost', port: 6379 }
        }), { virtual: true });
        app = createApp(queueService);

        const response = await request(app).get('/import');
        expect(response.status).toBe(200);
        expect(response.body.message).toMatch(/completed successfully/);
        expect(queueService.messages).toEqual(['Alpha', 'Beta', 'Gamma']);
    });
});