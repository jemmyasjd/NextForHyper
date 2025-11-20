const mysql = require('mysql2');

const pool = mysql.createPool({
    host: 'localhost',
    user: 'root',
    password: 'Jemmy.mysql',
    database: 'hyperlink_song'
});


module.exports = pool;