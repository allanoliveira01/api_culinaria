import usuarioModel from "../models/usuarioModel.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

const SECRET_KEY = "sua_chave_secreta";
const REFRESH_SECRET_KEY = "sua_chave_refresh";
const tokenBlacklist = [];

export const cadastrarUsuario = async (request, response) => {
  const { nome, email, senha, telefone, endereco, tipoUsuario, ativo } = request.body;

  if (!nome) return response.status(400).json({ mensagem: "O campo nome não pode ser nulo" });
  if (!email) return response.status(400).json({ mensagem: "O campo email não pode ser nulo" });
  if (!senha) return response.status(400).json({ mensagem: "O campo senha não pode ser nulo" });
  if (!telefone) return response.status(400).json({ mensagem: "O campo telefone não pode ser nulo" });
  if (!tipoUsuario) return response.status(400).json({ mensagem: "O campo tipoUsuario não pode ser nulo" });
  if (ativo === undefined) return response.status(400).json({ mensagem: "O campo ativo não pode ser nulo" });

  const senhaHash = bcrypt.hashSync(senha, 10);

  try {
    const novoUsuario = await usuarioModel.create({
      nome, email, senha: senhaHash, telefone, endereco, tipoUsuario, ativo
    });
    return response.status(201).json({ mensagem: "Usuário cadastrado com sucesso", usuario: novoUsuario });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ mensagem: "Erro interno do Servidor" });
  }
};

export const listarTodosUsuarios = async (request, response) => {
  try {
    const usuarios = await usuarioModel.findAll();
    response.status(200).json(usuarios);
  } catch (error) {
    console.error(error);
    response.status(500).json({ mensagem: "Erro interno ao listar usuarios" });
  }
};

export const atualizarUsuario = async (request, response) => {
  try {
    const { id } = request.params;
    const { nome, email, senha, telefone, endereco, tipoUsuario, ativo } = request.body;
    const atualizarUsuario = await usuarioModel.findByPk(id);

    if (!atualizarUsuario) {
      return response.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    atualizarUsuario.nome = nome;
    atualizarUsuario.email = email;
    atualizarUsuario.senha = senha;
    atualizarUsuario.telefone = telefone;
    atualizarUsuario.endereco = endereco;
    atualizarUsuario.tipoUsuario = tipoUsuario;
    atualizarUsuario.ativo = ativo;
    await atualizarUsuario.save();

    response.status(200).json(atualizarUsuario);
  } catch (error) {
    response.status(500).json({ mensagem: "Erro ao atualizar usuário" });
  }
};

export const buscarUsuarioPorId = async (request, response) => {
  try {
    const { id } = request.params;
    const usuario = await usuarioModel.findByPk(id);

    if (!usuario) {
      return response.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    return response.status(200).json({ mensagem: "Usuário encontrado", usuario });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ mensagem: "Erro ao buscar usuário" });
  }
};

export const deletarUsuario = async (request, response) => {
  try {
    const { id } = request.params;
    const usuario = await usuarioModel.findByPk(id);

    if (!usuario) {
      return response.status(404).json({ mensagem: "Usuário não encontrado" });
    }

    await usuario.destroy();
    response.status(204).send();
  } catch (error) {
    console.error(error);
    response.status(500).json({ mensagem: "Erro interno ao deletar usuário" });
  }
};

export const login = async (request, response) => {
  const { email, senha } = request.body;

  if (!email || !senha) {
    return response.status(400).json({ mensagem: "Email e senha são obrigatórios" });
  }

  try {
    const usuario = await usuarioModel.findOne({ where: { email } });
    if (!usuario) return response.status(401).json({ mensagem: "Usuário ou senha inválidos" });

    const senhaValida = bcrypt.compareSync(senha, usuario.senha);
    if (!senhaValida) return response.status(401).json({ mensagem: "Usuário ou senha inválidos" });

    const accessToken = jwt.sign(
      { id: usuario.id, nome: usuario.nome, tipoUsuario: usuario.tipoUsuario },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    const refreshToken = jwt.sign(
      { id: usuario.id, nome: usuario.nome },
      REFRESH_SECRET_KEY,
      { expiresIn: "7d" }
    );

    return response.status(200).json({
      success: true,
      data: {
        user: { id: usuario.id, nome: usuario.nome, email: usuario.email, tipoUsuario: usuario.tipoUsuario },
        accessToken,
        refreshToken,
        expiresIn: 3600
      }
    });
  } catch (error) {
    console.error(error);
    return response.status(500).json({ mensagem: "Erro interno ao fazer login" });
  }
};

export const logout = (request, response) => {
  const authHeader = request.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) return response.status(400).json({ mensagem: "Token não fornecido" });

  try {
    jwt.verify(token, SECRET_KEY);
    tokenBlacklist.push(token);
    return response.status(200).json({ mensagem: "Logout realizado com sucesso" });
  } catch (error) {
    return response.status(401).json({ mensagem: "Token inválido" });
  }
};

export const verificarToken = async (request, response) => {
  const authHeader = request.headers.authorization;
  const token = authHeader?.split(" ")[1];

  if (!token) return response.status(400).json({ mensagem: "Token não fornecido" });
  if (tokenBlacklist.includes(token)) return response.status(401).json({ mensagem: "Token inválido ou expirado" });

  try {
    const payload = jwt.verify(token, SECRET_KEY);
    const usuario = await usuarioModel.findByPk(payload.id);

    if (!usuario) return response.status(404).json({ mensagem: "Usuário não encontrado" });

    return response.status(200).json({ valido: true, usuario });
  } catch (error) {
    return response.status(401).json({ mensagem: "Token inválido ou expirado" });
  }
};

export const renovarToken = async (request, response) => {
  const { refreshToken } = request.body;

  if (!refreshToken) return response.status(400).json({ mensagem: "Refresh token é obrigatório" });

  try {
    const decoded = jwt.verify(refreshToken, REFRESH_SECRET_KEY);
    const usuario = await usuarioModel.findByPk(decoded.id);

    if (!usuario) return response.status(401).json({ mensagem: "Usuário não encontrado" });

    const newAccessToken = jwt.sign(
      { id: usuario.id, nome: usuario.nome, tipoUsuario: usuario.tipoUsuario },
      SECRET_KEY,
      { expiresIn: "1h" }
    );

    return response.status(200).json({ success: true, data: { accessToken: newAccessToken, expiresIn: 3600 } });
  } catch (error) {
    console.error(error);
    return response.status(401).json({ mensagem: "Refresh token inválido ou expirado" });
  }
};
