export function buildConnectionString(): string {
  const host     = process.env.DB2_HOST!;
  const port     = process.env.DB2_PORT     ?? '50000';
  const database = process.env.DB2_DATABASE!;
  const user     = process.env.DB2_USER!;
  const password = process.env.DB2_PASSWORD!;

  return `DATABASE=${database};HOSTNAME=${host};PORT=${port};PROTOCOL=TCPIP;UID=${user};PWD=${password};`;
}

export const DB2_SCHEMA = process.env.DB2_SCHEMA!;
