type Level = 'INFO' | 'WARN' | 'ERROR' | 'STEP';

function write(level: Level, message: string): void {
  const stamp = new Date().toISOString();
  // eslint-disable-next-line no-console
  console.log(`[${stamp}] [${level}] ${message}`);
}

export const logger = {
  info: (message: string) => write('INFO', message),
  warn: (message: string) => write('WARN', message),
  error: (message: string) => write('ERROR', message),
  step: (message: string) => write('STEP', message),
};
