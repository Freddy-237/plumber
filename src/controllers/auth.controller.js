const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const { v4: uuidv4 } = require("uuid");

const clean = (v) => {
    if (typeof v !== "string") return v;
    return v.trim().replace(/^"|"$/g, "").replace(/,$/, "");
};

module.exports = {
    register: async (req, res) => {
        try {
            console.log("========== REGISTER BACKEND ==========");
            console.log("Body:", req.body);
            console.log("Files:", req.files);
            
            // Nettoyage des entrées
            const name = clean(req.body.name);
            const phone = clean(req.body.phone);
            const city = clean(req.body.city);
            const district = clean(req.body.district) || '';
            const password = clean(req.body.password);
            const role = clean(req.body.role);
            const cni_number = clean(req.body.cni_number) || null;

            if (!name || !phone || !password || !city || !role) {
                return res.status(400).json({ 
                    message: "Champs obligatoires manquants: name, phone, password, city, role" 
                });
            }

            if (!["client", "plombier"].includes(role)) {
                return res.status(400).json({ 
                    message: "Role invalide. Doit être 'client' ou 'plombier'." 
                });
            }

            const id = uuidv4();

            // Gestion des fichiers (plombier)
            let profile_picture = null;
            let cni_image = null;

            if (req.files) {
                const pp = req.files.profile_picture;
                const ci = req.files.cni_image;

                if (pp) profile_picture = Array.isArray(pp) ? pp[0].filename : pp.filename;
                if (ci) cni_image = Array.isArray(ci) ? ci[0].filename : ci.filename;
            }

            // Hash le mot de passe (ASYNC/AWAIT)
            const hash = await bcrypt.hash(password, 10);

            const sql = `
                INSERT INTO users 
                (id, name, phone, city, district, password, role, profile_picture, cni_number, cni_image)
                VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            `;

            // Utilise await au lieu de callback
            await db.query(sql, [
                id, name, phone, city, district, hash, role,
                profile_picture, cni_number, cni_image
            ]);

            console.log("User inséré avec succès:", id);

            // Récupère l'utilisateur complet depuis la DB
            const [users] = await db.query(
                "SELECT id, name, phone, city, district, role, profile_picture, cni_number, cni_image, created_at FROM users WHERE id = ?",
                [id]
            );

            const user = users[0];

            console.log("User récupéré:", user);
            console.log("=====================================\n");

            // ✅ Retourne à la fois 'id' et 'user' complet
            res.status(201).json({ 
                message: "Utilisateur créé avec succès",
                id: user.id,
                user: user
            });

        } catch (error) {
            console.error("Erreur register:", error);
            res.status(500).json({ 
                message: "Erreur lors de la création de l'utilisateur",
                error: error.message 
            });
        }
    },

    login: async (req, res) => {
        try {
            console.log("========== LOGIN BACKEND ==========");
            console.log("Phone:", req.body.phone);
            
            const phone = clean(req.body.phone);
            const password = clean(req.body.password);

            if (!phone || !password) {
                return res.status(400).json({ 
                    message: "Téléphone et mot de passe requis" 
                });
            }

            const [results] = await db.query(
                "SELECT * FROM users WHERE phone = ?", 
                [phone]
            );

            if (results.length === 0) {
                return res.status(401).json({ 
                    message: "Téléphone incorrect" 
                });
            }

            const user = results[0];

            // Compare le mot de passe (ASYNC/AWAIT)
            const match = await bcrypt.compare(password, user.password);
            
            if (!match) {
                return res.status(401).json({ 
                    message: "Mot de passe incorrect" 
                });
            }

            const token = jwt.sign(
                { id: user.id, role: user.role }, 
                process.env.JWT_SECRET || "secretKey",
                { expiresIn: "7d" }
            );

            const { password: _, ...safeUser } = user;
            
            console.log("Login réussi pour:", phone);
            console.log("===================================\n");

            res.json({ 
                token, 
                user: safeUser 
            });

        } catch (error) {
            console.error("Erreur login:", error);
            res.status(500).json({ 
                message: "Erreur lors de la connexion",
                error: error.message 
            });
        }
    },

    // ... reste du code (getAllUsers, getUserById, getUsersByRole) - ils sont corrects
    getAllUsers: async (req, res) => {
        try {
            const [results] = await db.query(
                "SELECT id, name, phone, city, district, role, profile_picture, cni_number, cni_image, created_at FROM users"
            );
            res.json(results);
        } catch (error) {
            res.status(500).json({ 
                message: "Erreur lors de la récupération des utilisateurs", 
                error: error.message 
            });
        }
    },

    getUserById: async (req, res) => {
        try {
            const [results] = await db.query(
                "SELECT id, name, phone, city, district, role, profile_picture, cni_number, cni_image, created_at FROM users WHERE id = ?",
                [req.params.id]
            );
            
            if (results.length === 0) {
                return res.status(404).json({ 
                    message: "Utilisateur non trouvé" 
                });
            }
            
            res.json(results[0]);
        } catch (error) {
            res.status(500).json({ 
                message: "Erreur lors de la récupération de l'utilisateur", 
                error: error.message 
            });
        }
    },

    getUsersByRole: async (req, res) => {
        try {
            const role = req.params.role;
            
            if (!['client', 'plombier'].includes(role)) {
                return res.status(400).json({ 
                    message: "Rôle invalide. Doit être 'client' ou 'plombier'" 
                });
            }
            
            const [results] = await db.query(
                "SELECT id, name, phone, city, district, role, profile_picture, cni_number, cni_image, created_at FROM users WHERE role = ?",
                [role]
            );
            
            res.json(results);
        } catch (error) {
            res.status(500).json({ 
                message: "Erreur lors de la récupération des utilisateurs", 
                error: error.message 
            });
        }
    }
};
