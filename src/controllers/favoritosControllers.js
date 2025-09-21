import { request } from "node:http";
import { chefeModel, receitasModel, favoritosModel } from "../models/association.js";

export const adicionarFavorito = async (request, response) => {
    const { chefeId, receitaId, categoria, observacoes, prioridade } = request.body;

    if (!chefeId || !receitaId) {
        return response.status(400).json({ mensagem: "chefId e receitaId são obrigatórios" });
    }

    try {
        const chef = await chefeModel.findByPk(chefeId);
        if (!chef) return response.status(404).json({ mensagem: "Chef não encontrado" });

        const receita = await receitasModel.findByPk(receitaId);
        if (!receita) return response.status(404).json({ mensagem: "Receita não encontrada" });

        const favoritoExistente = await favoritosModel.findOne({ where: { chefeId, receitaId } });
        if (favoritoExistente) return response.status(400).json({ mensagem: "Essa receita já está nos favoritos do chef" });

        const favorito = await favoritosModel.create({
            usuarioId: chefeId,
            chefeId,
            receitaId,
            dataAdicionada: new Date(),
            categoria,
            observacoes,
            prioridade,
            tentativasPreparo: 0,
        });

        const favoritoComDetalhes = await favoritosModel.findByPk(favorito.id, {
            include: [
                { model: chefeModel, as: 'chefe', attributes: ['id', 'nome'] },
                { model: receitasModel, as: 'receita', attributes: ['id', 'titulo'] }
            ]
        });

        return response.status(201).json({ mensagem: "Receita adicionada aos favoritos", favorito: favoritoComDetalhes });
    } catch (error) {
        console.error(error);
        return response.status(500).json({ mensagem: "Erro ao adicionar receita aos favoritos" });
        console.log(error)
    }
};

export const listarFavoritas = async (request, response) => {
    const { usuarioId } = req.params
    if (!usuarioId) {
        return response.status(400).json({ mensagem: "usuarioId é obrigatório" });
    }

    try {
        const favoritas = await favoritosModel.findAll({
            where: { usuarioId },
            include: [
                {
                    model: chefeModel,
                    as: "chefe",
                    attributes: ["id", "nome"]
                },
                {
                    model: receitasModel,
                    as: "receita",
                    attributes: ["id", "titulo", "descricao", "tempoPreparo", "porcoes", "dificuldade"]
                }
            ],
        });

        const resultado = favoritas.map(fav => ({
            id: fav.id,
            dataAdicionada: fav.dataAdicionada,
            categoria: fav.categoria,
            observacoes: fav.observacoes,
            prioridade: fav.prioridade,
            tentativasPreparo: fav.tentativasPreparo,
            chef: fav.chefe,
            receita: fav.receita
        }));

        res.status(200).json({ total: favoritas.length, favoritas: resultado });
    } catch (error) {
        console.error(error);
        response.status(500).json({ mensagem: "Erro ao listar favoritas" });
    }
};

export const buscarFavoritaDetalhes = async (request, response) => {
    const { id } = request.params;

    if (!id) {
        return response.status(400).json({ mensagem: "ID da favorita é obrigatório" });
    }

    try {
        const favorita = await favoritosModel.findByPk(id, {
            include: [
                {
                    model: chefeModel,
                    as: "chefe",  // Use o alias correto da associação
                    attributes: ["id", "nome", "especialidade"]
                },
                {
                    model: receitasModel,
                    as: "receita", // Use o alias correto da associação
                    attributes: [
                        "id",
                        "titulo",
                        "descricao",
                        "ingredientes",
                        "modoPreparo",
                        "tempoPreparo",
                        "porcoes",
                        "dificuldade",
                        "imagemPrato",
                        "imagem_url"
                    ]
                }
            ]
        });

        if (!favorita) {
            return response.status(404).json({ mensagem: "Favorita não encontrada" });
        }

        res.status(200).json(favorita);
    } catch (error) {
        console.error(error);
        response.status(500).json({ mensagem: "Erro ao buscar detalhes da favorita" });
    }
};

export const listarTodasFavoritas = async (request, response) => {
    try {
        const favoritas = await favoritosModel.findAll({
            include: [
                {
                    model: chefeModel,
                    as: "chefe",
                    attributes: ["id", "nome", "especialidade"]
                },
                {
                    model: receitasModel,
                    as: "receita",
                    attributes: [
                        "id",
                        "titulo",
                        "descricao",
                        "tempoPreparo",
                        "porcoes",
                        "dificuldade"
                    ]
                }
            ],
            order: [["dataAdicionada", "DESC"]] // ordena da mais recente para a mais antiga
        });

        const resultado = favoritas.map(fav => ({
            id: fav.id,
            dataAdicionada: fav.dataAdicionada,
            categoria: fav.categoria,
            observacoes: fav.observacoes,
            prioridade: fav.prioridade,
            tentativasPreparo: fav.tentativasPreparo,
            chef: fav.chefe,
            receita: fav.receita
        }));

        response.status(200).json({ total: favoritas.length, favoritas: resultado });
    } catch (error) {
        console.error(error);
        response.status(500).json({ mensagem: "Erro ao listar todas as favoritas" });
    }
};

export const removerFavorito = async (request, response) => {
    const { id } = request.params;

    if (!id) {
        return response.status(400).json({ mensagem: "ID do favorito é obrigatório" });
    }

    try {
        const favorito = await favoritosModel.findByPk(id);

        if (!favorito) {
            return response.status(404).json({ mensagem: "Favorito não encontrado" });
        }

        await favorito.destroy();

        response.status(200).json({ mensagem: "Receita removida dos favoritos" });
    } catch (error) {
        console.error(error);
        response.status(500).json({ mensagem: "Erro ao remover favorito" });
    }
};
