import mysql from 'mysql2/promise';

console.log("--- DB CONNECTION CHECK ---");
console.log("USER IS:", process.env.KUMA_DB_USER);
console.log("PASS IS:", process.env.KUMA_DB_PASSWORD);
console.log("---------------------------");

export const kuma_db = mysql.createPool({
	host: process.env.KUMA_DB_HOST,
	user: process.env.KUMA_DB_USER,
	password: process.env.KUMA_DB_PASSWORD,
	database: process.env.KUMA_DB_NAME,
	waitForConnections: true,
	connectionLimit: 10,
});