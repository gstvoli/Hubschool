export const logger = {
  info(event: string, data?: Record<string, unknown>): void {
    const payload = { level: 'info', event, timestamp: new Date().toISOString(), ...data };
    console.log(JSON.stringify(payload));
  },
  warn(event: string, data?: Record<string, unknown>): void {
    const payload = { level: 'warn', event, timestamp: new Date().toISOString(), ...data };
    console.warn(JSON.stringify(payload));
  },
  error(event: string, data?: Record<string, unknown>): void {
    const payload = { level: 'error', event, timestamp: new Date().toISOString(), ...data };
    console.error(JSON.stringify(payload));
  },
};
