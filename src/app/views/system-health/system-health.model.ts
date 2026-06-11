export interface JvmMetrics {
  heapUsed: number;
  heapMax: number;
  heapCommitted: number;
  nonHeapUsed: number;
  nonHeapCommitted: number;
  cpuUsagePercent: number;
  availableProcessors: number;
  uptimeSeconds: number;
  gcCount: number;
  gcTimeMs: number;
}

export interface DatabaseMetrics {
  connected: boolean;
  databaseUrl: string;
  databaseProduct: string;
  databaseVersion: string;
  totalConnections: number;
  activeConnections: number;
  idleConnections: number;
  tableCounts: Record<string, number>;
  responseTimeMs: string;
}

export interface StorageMetrics {
  minioReachable: boolean;
  minioEndpoint: string;
  minioObjectCount: number;
  minioTotalSizeBytes: number;
  minioBucketName: string;
  diskFreeBytes: number;
  diskTotalBytes: number;
  diskUsableBytes: number;
  diskUsagePercent: number;
  diskPath: string;
}

export interface ApplicationMetrics {
  appName: string;
  appVersion: string;
  javaVersion: string;
  osName: string;
  osArch: string;
  totalRequests: number;
  errorCount: number;
  errorRatePercent: number;
  activeSessions: number;
  startupTimestamp: number;
}

export interface SystemHealth {
  status: 'HEALTHY' | 'DEGRADED' | 'DOWN';
  timestamp: number;
  jvm: JvmMetrics;
  database: DatabaseMetrics;
  storage: StorageMetrics;
  application: ApplicationMetrics;
}
