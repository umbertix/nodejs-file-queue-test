// TODO: allow for .env files to override for development
const config = {
  inputFilePath: "input.txt",
  outputFilePath: "output.txt",
  redis: {
    host: "localhost",
    port: 6379,
  },
};

module.exports = config;
