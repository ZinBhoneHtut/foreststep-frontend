import { Component, OnInit, OnDestroy, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatChipsModule } from '@angular/material/chips';
import { MatDividerModule } from '@angular/material/divider';
import { MatTabsModule } from '@angular/material/tabs';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule, PageEvent } from '@angular/material/paginator';
import { MatExpansionModule } from '@angular/material/expansion';
import { TranslateModule } from '@ngx-translate/core';
import { NgxChartsModule } from '@swimlane/ngx-charts';
import { interval, Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SystemHealthService } from './system-health.service';
import { LogService } from './log.service';
import { SystemHealth, JvmMetrics, DatabaseMetrics, StorageMetrics, ApplicationMetrics } from './system-health.model';
import { LogEntry, LogPage } from './log.model';

interface MiniCard {
  label: string;
  value: string;
  icon: string;
  colorClass: string;
  subtext?: string;
}

interface ChartDatum {
  name: string;
  value: number;
}

type TabId = 'health' | 'system' | 'app';

@Component({
  selector: 'app-system-health',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    MatCardModule,
    MatProgressBarModule,
    MatIconModule,
    MatButtonModule,
    MatTooltipModule,
    MatChipsModule,
    MatDividerModule,
    MatTabsModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatTableModule,
    MatPaginatorModule,
    MatExpansionModule,
    TranslateModule,
    NgxChartsModule,
  ],
  templateUrl: './system-health.component.html',
  styleUrls: ['./system-health.component.scss'],
})
export class SystemHealthComponent implements OnInit, OnDestroy {
  private healthService = inject(SystemHealthService);
  private logService = inject(LogService);
  private destroy$ = new Subject<void>();

  // ── Tabs ──
  activeTab: TabId = 'health';

  // ── Health ──
  health: SystemHealth | null = null;
  loading = true;
  error = false;
  lastUpdated = '';
  autoRefresh = true;

  miniCards: MiniCard[] = [];
  cpuGauge: any[] = [];
  heapGauge: any[] = [];
  diskGauge: any[] = [];
  memoryPie: ChartDatum[] = [];
  storagePie: ChartDatum[] = [];
  tableBar: ChartDatum[] = [];
  requestBar: ChartDatum[] = [];

  gaugeColorScheme: any = { name: 'gauge', selectable: true, group: 'ordinal', domain: ['#22C55E', '#F59E0B', '#EF4444'] };
  forestScheme: any = { name: 'forest', selectable: true, group: 'ordinal', domain: ['#2E7D32', '#66BB6A', '#A5D6A7', '#1B5E20', '#43A047', '#81C784'] };
  warmScheme: any = { name: 'warm', selectable: true, group: 'ordinal', domain: ['#2E7D32', '#EF4444', '#F59E0B', '#3B82F6'] };

  gaugeWidth = 280;
  gaugeHeight = 220;
  pieWidth = 320;
  pieHeight = 240;
  barWidth = 320;
  barHeight = 240;

  // ── System Logs ──
  systemPage: LogPage | null = null;
  systemLoading = false;
  systemError = false;
  availableDates: string[] = [];
  systemColumns = ['timestamp', 'level', 'logger', 'username', 'sessionId', 'httpMethod', 'requestUri', 'message'];

  systemFilters = {
    date: '',
    level: '',
    username: '',
    sessionId: '',
    logger: '',
  };

  // ── Application Logs ──
  appPage: LogPage | null = null;
  appLoading = false;
  appError = false;
  appColumns = ['timestamp', 'level', 'logger', 'username', 'sessionId', 'httpMethod', 'requestUri', 'message'];

  appFilters = {
    date: '',
    level: '',
    username: '',
    sessionId: '',
    logger: '',
  };

  ngOnInit(): void {
    this.loadHealth();
    this.loadDates();
    if (this.autoRefresh) {
      interval(30000)
        .pipe(takeUntil(this.destroy$))
        .subscribe(() => {
          if (this.activeTab === 'health') {
            this.loadHealth();
          }
        });
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  onTabChange(index: number): void {
    const tabs: TabId[] = ['health', 'system', 'app'];
    this.activeTab = tabs[index] ?? 'health';
    if (this.activeTab === 'system' && !this.systemPage) {
      this.loadSystemLogs();
    }
    if (this.activeTab === 'app' && !this.appPage) {
      this.loadAppLogs();
    }
  }

  // ── Health methods ──
  loadHealth(): void {
    this.loading = true;
    this.error = false;
    this.healthService.getHealth()
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.health = data;
          this.lastUpdated = new Date().toLocaleTimeString();
          this.buildCharts(data);
          this.buildMiniCards(data);
          this.loading = false;
        },
        error: () => {
          this.error = true;
          this.loading = false;
        },
      });
  }

  private buildMiniCards(data: SystemHealth): void {
    const cards: MiniCard[] = [];
    const statusMap: Record<string, { cls: string; icon: string }> = {
      HEALTHY: { cls: 'green', icon: 'check_circle' },
      DEGRADED: { cls: 'amber', icon: 'warning' },
      DOWN: { cls: 'red', icon: 'error' },
    };
    const s = statusMap[data.status] || { cls: 'grey', icon: 'help' };
    cards.push({
      label: 'systemHealth.status',
      value: `systemHealth.statuses.${data.status}`,
      icon: s.icon,
      colorClass: s.cls,
    });
    cards.push({
      label: 'systemHealth.database.title',
      value: data.database.connected ? 'systemHealth.database.connected' : 'systemHealth.database.disconnected',
      icon: 'storage',
      colorClass: data.database.connected ? 'green' : 'red',
      subtext: data.database.responseTimeMs,
    });
    cards.push({
      label: 'systemHealth.storage.title',
      value: data.storage.minioReachable ? 'systemHealth.storage.minioConnected' : 'systemHealth.storage.minioDisconnected',
      icon: 'cloud',
      colorClass: data.storage.minioReachable ? 'green' : 'red',
      subtext: `${this.formatBytes(data.storage.minioTotalSizeBytes)}`,
    });
    cards.push({
      label: 'systemHealth.jvm.uptime',
      value: this.formatDuration(data.jvm.uptimeSeconds),
      icon: 'schedule',
      colorClass: 'blue',
    });
    const errCls = data.application.errorRatePercent > 5 ? 'red' : data.application.errorRatePercent > 1 ? 'amber' : 'green';
    cards.push({
      label: 'systemHealth.application.errors',
      value: `${data.application.errorRatePercent}%`,
      icon: 'bug_report',
      colorClass: errCls,
      subtext: `${data.application.errorCount} errors`,
    });
    this.miniCards = cards;
  }

  private buildCharts(data: SystemHealth): void {
    this.cpuGauge = [{ name: 'CPU', value: Math.min(100, Math.round(data.jvm.cpuUsagePercent)) }];
    const heapPct = data.jvm.heapMax > 0 ? Math.min(100, Math.round((data.jvm.heapUsed / data.jvm.heapMax) * 100)) : 0;
    this.heapGauge = [{ name: 'Heap', value: heapPct }];
    this.diskGauge = [{ name: 'Disk', value: Math.min(100, Math.round(data.storage.diskUsagePercent)) }];

    const heapFree = Math.max(0, data.jvm.heapCommitted - data.jvm.heapUsed);
    this.memoryPie = [
      { name: 'Heap Used', value: data.jvm.heapUsed },
      { name: 'Heap Free', value: heapFree },
      { name: 'Non-Heap', value: data.jvm.nonHeapUsed },
    ];

    this.storagePie = [
      { name: 'MinIO Objects', value: data.storage.minioTotalSizeBytes },
      { name: 'Disk Used (other)', value: Math.max(0, data.storage.diskTotalBytes - data.storage.diskFreeBytes - data.storage.minioTotalSizeBytes) },
      { name: 'Disk Free', value: data.storage.diskFreeBytes },
    ];

    this.tableBar = Object.entries(data.database.tableCounts).map(([name, count]) => ({
      name: this.capitalizeFirst(name),
      value: count,
    }));

    this.requestBar = [
      { name: 'Requests', value: data.application.totalRequests },
      { name: 'Errors', value: data.application.errorCount },
    ];
  }

  // ── System Log methods ──
  loadDates(): void {
    this.logService.getAvailableDates()
      .pipe(takeUntil(this.destroy$))
      .subscribe(dates => this.availableDates = dates);
  }

  loadSystemLogs(page: number = 0, size: number = 50): void {
    this.systemLoading = true;
    this.systemError = false;
    this.logService.getSystemLogs({ ...this.systemFilters, page, size })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.systemPage = data;
          this.systemLoading = false;
        },
        error: () => {
          this.systemError = true;
          this.systemLoading = false;
        },
      });
  }

  onSystemPageChange(event: PageEvent): void {
    this.loadSystemLogs(event.pageIndex, event.pageSize);
  }

  applySystemFilters(): void {
    this.loadSystemLogs(0);
  }

  resetSystemFilters(): void {
    this.systemFilters = { date: '', level: '', username: '', sessionId: '', logger: '' };
    this.loadSystemLogs(0);
  }

  // ── Application Log methods ──
  loadAppLogs(page: number = 0, size: number = 50): void {
    this.appLoading = true;
    this.appError = false;
    this.logService.getLogs({ ...this.appFilters, page, size })
      .pipe(takeUntil(this.destroy$))
      .subscribe({
        next: (data) => {
          this.appPage = data;
          this.appLoading = false;
        },
        error: () => {
          this.appError = true;
          this.appLoading = false;
        },
      });
  }

  onAppPageChange(event: PageEvent): void {
    this.loadAppLogs(event.pageIndex, event.pageSize);
  }

  applyAppFilters(): void {
    this.loadAppLogs(0);
  }

  resetAppFilters(): void {
    this.appFilters = { date: '', level: '', username: '', sessionId: '', logger: '' };
    this.loadAppLogs(0);
  }

  // ── Formatting ──
  formatBytes(bytes: number): string {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB', 'TB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  }

  formatDuration(seconds: number): string {
    const d = Math.floor(seconds / 86400);
    const h = Math.floor((seconds % 86400) / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    const parts: string[] = [];
    if (d > 0) parts.push(`${d}d`);
    if (h > 0) parts.push(`${h}h`);
    if (m > 0) parts.push(`${m}m`);
    if (s > 0 || parts.length === 0) parts.push(`${s}s`);
    return parts.join(' ');
  }

  heapPercent(jvm: JvmMetrics): number {
    if (!jvm.heapMax || jvm.heapMax <= 0) return 0;
    return Math.min(100, Math.round((jvm.heapUsed / jvm.heapMax) * 100));
  }

  diskPercent(storage: StorageMetrics): number {
    return Math.min(100, Math.round(storage.diskUsagePercent));
  }

  statusColor(status: string): string {
    switch (status) {
      case 'HEALTHY': return 'status-healthy';
      case 'DEGRADED': return 'status-degraded';
      case 'DOWN': return 'status-down';
      default: return 'status-unknown';
    }
  }

  statusIcon(status: string): string {
    switch (status) {
      case 'HEALTHY': return 'check_circle';
      case 'DEGRADED': return 'warning';
      case 'DOWN': return 'error';
      default: return 'help';
    }
  }

  startupDuration(startupTimestamp: number): string {
    const seconds = Math.floor((Date.now() - startupTimestamp) / 1000);
    return this.formatDuration(seconds);
  }

  private capitalizeFirst(str: string): string {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  gaugeColor(percent: number): string {
    if (percent < 60) return '#22C55E';
    if (percent < 85) return '#F59E0B';
    return '#EF4444';
  }

  pieTooltip = (data: any): string => {
    const name = data?.data?.name || data?.name || '';
    const value = data?.data?.value || data?.value || 0;
    return `<span class="tooltip-name">${name}</span>: <strong>${this.formatBytes(value)}</strong>`;
  };

  // Log level color
  levelColor(level: string): string {
    switch ((level || '').toUpperCase()) {
      case 'ERROR': return 'level-error';
      case 'WARN': return 'level-warn';
      case 'INFO': return 'level-info';
      case 'DEBUG': return 'level-debug';
      case 'TRACE': return 'level-trace';
      default: return 'level-default';
    }
  }
}
