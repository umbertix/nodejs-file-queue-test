.PHONY: install start test docker-build docker-run redis-up k8s-deploy lint format

install:
    npm install

start:
    npm start

test:
    npm test

docker-build:
    docker build -t nodejs-queue-app .

docker-run:
    docker run -p 3000:3000 --env NODE_ENV=production nodejs-queue-app

docker-compose-up:
	docker-compose up -d

redis-up:
    docker run -d -p 6379:6379 redis

k8s-deploy:
	kubectl apply -f k8s/deployment.yaml

lint:
    npm run lint

format:
    npm run format