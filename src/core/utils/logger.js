import winston from 'winston';
import path from 'path';
import fs from 'fs';

const logsDir = path.resolve('data/logs');
fs.mkdirSync(logsDir, { recursive: true });

const today = new Date().toISOString().slice(0, 10);

const logger = winston.createLogger({
  level: 'info',
  format: winston.format.combine(
    winston.format.timestamp({ format: 'HH:mm:ss' }),
    winston.format.printf(({ timestamp, level, message }) => {
      return `[${timestamp}] ${level.toUpperCase()}: ${message}`;
    })
  ),
  transports: [
    new winston.transports.Console(),
    new winston.transports.File({
      filename: path.join(logsDir, `${today}.log`),
    }),
  ],
});

export default logger;
