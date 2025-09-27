import mysql from "mysql2/promise";

const pool = mysql.createPool({
    host: "localhost", // aapka DB host
    user: "root", // aapka DB user
    password: "", // aapka DB password
    database: "ism_db", // aapka DB name
});

export default pool;