import { Router } from "express";
import { atualizarReceita, buscarReceita, criarReceita, deletarReceita, listarReceitas, cadastrarCapaReceita, buscarImagemCapa } from "../controllers/receitasControllrs.js";

import { imageUpload } from "../middleware/imageUpload.js";

const router = Router();

router.post("/", criarReceita)
router.get("/", listarReceitas)
router.get("/:id", buscarReceita)
router.put("/:id", atualizarReceita)
router.delete("/:id", deletarReceita)


router.post("/:id/imagem", imageUpload.single("imagem"), cadastrarCapaReceita);
router.get("/:id/imagem", imageUpload.single('imagem'), buscarImagemCapa);
export default router;      