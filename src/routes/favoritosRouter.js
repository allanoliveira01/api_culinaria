import { Router } from "express";
import {adicionarFavorito, buscarFavoritaDetalhes, listarFavoritas, listarTodasFavoritas, removerFavorito   } from "../controllers/favoritosControllers.js"

const router = Router();

router.post("/", adicionarFavorito)
router.get("/favoritas/:usuarioId", listarFavoritas)
router.get("/:id", buscarFavoritaDetalhes)
router.get("/admin/favoritas", listarTodasFavoritas);
router.delete("/:id", removerFavorito);


export default router;