// Shim: re-export MySQL-based helpers from database.js
// This file is kept as a compatibility layer for older imports that
// referenced `config/database-sqlite.js`. After migrating to MySQL
// the canonical module is `config/database.js`.
module.exports = require('./database');
