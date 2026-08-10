import mysql from 'mysql2/promise';

console.log("--- DB CONNECTION CHECK ---");
console.log("HOST IS:", process.env.KUMA_DB_HOST);
console.log("PORT IS:", process.env.KUMA_DB_PORT);
console.log("USER IS:", process.env.KUMA_DB_USER);
console.log("PASS IS:", process.env.KUMA_DB_PASSWORD);
console.log("---------------------------");

export const kuma_db = mysql.createPool({
	host: process.env.KUMA_DB_HOST,
	port: parseInt(process.env.KUMA_DB_PORT ?? '3306', 10),
	user: process.env.KUMA_DB_USER,
	password: process.env.KUMA_DB_PASSWORD,
	database: process.env.KUMA_DB_NAME,
	waitForConnections: true,
	connectionLimit: 10,
});