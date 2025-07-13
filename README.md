# Node.js Queue Application

A Node.js application that demonstrates a file-to-queue and queue-to-file workflow using Redis as a queue backend. The app exposes HTTP endpoints for importing file lines into a queue and exporting queue messages back to a file. It is designed for extensibility and cloud-native deployment (Docker, Kubernetes).

---

## Features

- **Import**: Reads an input file line by line and pushes each line to a Queue.
- **Export**: Reads messages from the queue and writes them to an output file.
- **Express API**: `/import` and `/export` endpoints for triggering operations.
- **Pluggable Queue Service**: Easily swap Redis for another queue backend.
- **Docker & Kubernetes Ready**: Includes Dockerfile and Kubernetes manifests.
- **Testing**: Jest-based tests with in-memory queue service mocks.

---

## Setup Instructions

### 1. Clone the repository

```sh
git clone <repository-url>
cd nodejs-sqs-queue-app
```

### 2. Install dependencies

```sh
make install
```

### 3. Configure Redis

Ensure you have a Redis server running (default: `localhost:6379`).  
You can use Docker for local development:

```sh
make redis-up
```

### 4. Configure Input/Output Files

Create env files to override the default configs.

---

## Usage

### Run the Express App

```sh
make start
```

- Visit [http://localhost:3000](http://localhost:3000) for the landing page.
- Trigger import: [http://localhost:3000/import](http://localhost:3000/import)
- Trigger export: [http://localhost:3000/export](http://localhost:3000/export)

### Run Tests

```sh
make test
```

### Lint and Format

```sh
make lint
make format
```

---

## Docker

Build and run the app in Docker:

```sh
make docker-build
make docker-run
```

---

## Kubernetes

Deploy to Kubernetes:

```sh
make k8s-deploy
```

This will deploy the app, expose it as a ClusterIP service, and set up horizontal pod autoscaling based on CPU.

---

## Extending the Queue Service

The queue service is designed to be pluggable.  
To add a new backend (e.g., AWS SQS, RabbitMQ):

1. **Create a new class** that extends `QueueService` in `src/service/<NAME>QueueService.js`.
2. **Implement all required methods** (`sendMessage`, `init`, etc.).
3. **Inject your new service** into the app (see `src/app.js`).

**Example:**

```js
// src/service/sqsQueueService.js
const QueueService = require('../interface/queueService');
class SQSQueueService extends QueueService {
  async sendMessage(message) { /* ... */ }
  async receiveMessage() { /* ... */ }
  async init() { /* ... */ }
  // Implement other required methods...
}
module.exports = SQSQueueService;
```

Then, in your app entrypoint:

```js
const SQSQueueService = require('./service/sqsQueueService');
const queueService = new SQSQueueService(/* config */);
const app = createApp(queueService);
```

---