import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "localhost", // aapka DB host
    user: "root", // DB username
    password: "", // DB password
    database: "ism_db", // aapka DB name
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0,
});

export default pool;