import express from "express";
import multer from "multer";
import { criarReceita } from "../controller/receita.controller.js";

const router = express.Router();

// multer vai salvar temporariamente em /uploads
const upload = multer({
    dest: "uploads/",
    limits: {
        fileSize: 25 * 1024 * 1024 // 25MB (opcional)
    }
});

// rota para texto
router.post("/perguntar", express.json(), async (req, res, next) => {
    req.file = null; // garante comportamento consistente
    next();
}, criarReceita);

// rota para áudio + texto
router.post("/perguntar-audio",
    upload.single("audio"), // <-- nome EXATO que o front envia
    criarReceita
);

export default router;
