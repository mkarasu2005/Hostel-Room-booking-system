const sql = require('mssql');

const config = {
  server: process.env.SQL_SERVER,
  database: process.env.SQL_DATABASE,
  user: process.env.SQL_USER,
  password: process.env.SQL_PASSWORD,
  options: { encrypt: (process.env.SQL_ENCRYPT || 'true') === 'true', enableArithAbort: true },
  pool: { max: 10, min: 0, idleTimeoutMillis: 30000 }
};

let poolPromise;
function getPool(){ if(!poolPromise){ poolPromise = new sql.ConnectionPool(config).connect(); } return poolPromise; }

module.exports = { sql, getPool };