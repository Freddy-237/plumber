const mysql = require("mysql2");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "leplombierdb",
    port: 3306,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test de la connexion
db.getConnection((err, connection) => {
    if (err) {
        console.error("Erreur de connexion à MySQL:", err.message);
        return;
    }
    console.log("✓ Connecté à MySQL (XAMPP)");
    connection.release();
});

module.exports = db.promise();
