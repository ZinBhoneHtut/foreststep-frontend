export interface LogEntry {
  timestamp: string;
  level: string;
  logger: string;
  sessionId: string;
  username: string;
  clientIp: string;
  httpMethod: string;
  requestUri: string;
  action: string;
  statusCode: string;
  sourceFile: string;
  sourceLine: number;
  message: string;
}

export interface LogPage {
  logs: LogEntry[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

export interface LogFilters {
  date: string;
  level: string;
  username: string;
  sessionId: string;
  logger: string;
}
