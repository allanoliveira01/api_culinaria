import { Router } from "express"; 
import { atualizarUsuario, buscarUsuarioPorId, cadastrarUsuario, deletarUsuario, listarTodosUsuarios, logout, login, verificarToken, renovarToken } from "../controllers/usuarioControllers.js";

const router = Router();

router.post("/", cadastrarUsuario)
router.get("/", listarTodosUsuarios)
router.put("/:id", atualizarUsuario)
router.get("/verificar", verificarToken);
router.get("/:id", buscarUsuarioPorId)
router.delete("/:id", deletarUsuario)
router.post('/login', login);
router.post("/logout", logout);
router.post("/renovar", renovarToken)

export default router;  