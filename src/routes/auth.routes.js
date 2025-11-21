const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");
const multer = require("multer");

// Dossier où stocker les fichiers
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage: storage });

// Pour plombier : 2 fichiers possibles (optionnels)
router.post("/register", 
    (req, res, next) => {
        upload.fields([
            { name: "profile_picture", maxCount: 1 },
            { name: "cni_image", maxCount: 1 }
        ])(req, res, (err) => {
            // Si erreur multer, on ignore et continue
            if (err instanceof multer.MulterError || err) {
                console.warn("Multer ignoré:", err.message);
            }
            next();
        });
    },
    authController.register
);

router.post("/login", authController.login);

// Routes GET pour lire les données
router.get("/users", authController.getAllUsers);
router.get("/users/:id", authController.getUserById);
router.get("/users/role/:role", authController.getUsersByRole);

module.exports = router;
