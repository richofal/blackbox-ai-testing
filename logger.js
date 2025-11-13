/**
 * BlackBox Logger - A comprehensive logging utility
 * Supports multiple log levels and both console and UI display
 */

class Logger {
  constructor(options = {}) {
    this.logs = [];
    this.maxLogs = options.maxLogs || 100;
    this.enableConsole = options.enableConsole !== false;
    this.enableUI = options.enableUI !== false;
    this.logLevels = {
      DEBUG: { priority: 0, color: "#6c757d", label: "DEBUG" },
      INFO: { priority: 1, color: "#0dcaf0", label: "INFO" },
      WARN: { priority: 2, color: "#ffc107", label: "WARN" },
      ERROR: { priority: 3, color: "#dc3545", label: "ERROR" },
    };
    this.minLogLevel = options.minLogLevel || "DEBUG";
  }

  /**
   * Core logging method
   */
  _log(level, message, data = null) {
    const logLevel = this.logLevels[level];
    const minLevel = this.logLevels[this.minLogLevel];

    if (logLevel.priority < minLevel.priority) {
      return;
    }

    const timestamp = new Date().toISOString();
    const logEntry = {
      timestamp,
      level,
      message,
      data,
      color: logLevel.color,
    };

    // Store log
    this.logs.push(logEntry);
    if (this.logs.length > this.maxLogs) {
      this.logs.shift();
    }

    // Console output
    if (this.enableConsole) {
      const consoleMethod =
        level === "ERROR"
          ? "error"
          : level === "WARN"
          ? "warn"
          : level === "INFO"
          ? "info"
          : "log";
      const prefix = `[${timestamp}] [${level}]`;
      if (data) {
        console[consoleMethod](prefix, message, data);
      } else {
        console[consoleMethod](prefix, message);
      }
    }

    // UI output
    if (this.enableUI) {
      this._updateUI(logEntry);
    }

    return logEntry;
  }

  /**
   * Public logging methods
   */
  debug(message, data) {
    return this._log("DEBUG", message, data);
  }

  info(message, data) {
    return this._log("INFO", message, data);
  }

  warn(message, data) {
    return this._log("WARN", message, data);
  }

  error(message, data) {
    return this._log("ERROR", message, data);
  }

  /**
   * Update UI with new log entry
   */
  _updateUI(logEntry) {
    const logContainer = document.getElementById("log-entries");
    if (!logContainer) return;

    const logElement = document.createElement("div");
    logElement.className = `log-entry log-${logEntry.level.toLowerCase()}`;

    const time = new Date(logEntry.timestamp).toLocaleTimeString();
    const dataStr = logEntry.data
      ? `\n${JSON.stringify(logEntry.data, null, 2)}`
      : "";

    logElement.innerHTML = `
      <span class="log-time">${time}</span>
      <span class="log-level" style="color: ${logEntry.color}">[${
      logEntry.level
    }]</span>
      <span class="log-message">${this._escapeHtml(logEntry.message)}</span>
      ${
        dataStr
          ? `<pre class="log-data">${this._escapeHtml(dataStr)}</pre>`
          : ""
      }
    `;

    logContainer.appendChild(logElement);
    logContainer.scrollTop = logContainer.scrollHeight;
  }

  /**
   * Escape HTML to prevent XSS
   */
  _escapeHtml(text) {
    const div = document.createElement("div");
    div.textContent = text;
    return div.innerHTML;
  }

  /**
   * Clear all logs
   */
  clear() {
    this.logs = [];
    const logContainer = document.getElementById("log-entries");
    if (logContainer) {
      logContainer.innerHTML = "";
    }
    this.info("Logs cleared");
  }

  /**
   * Get all logs
   */
  getLogs() {
    return [...this.logs];
  }

  /**
   * Export logs as JSON
   */
  exportLogs() {
    const dataStr = JSON.stringify(this.logs, null, 2);
    const dataBlob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `logs-${Date.now()}.json`;
    link.click();
    URL.revokeObjectURL(url);
    this.info("Logs exported successfully");
  }
}

// Create global logger instance
const logger = new Logger({
  enableConsole: true,
  enableUI: true,
  minLogLevel: "DEBUG",
});

// Make logger available globally
window.logger = logger;
