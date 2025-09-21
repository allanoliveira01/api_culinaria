import { chefeModel, receitasModel } from "../models/association.js"
import path from "path"

export const criarReceita = async (request, response) => {
  const { titulo, descricao, ingredientes, modoPreparo, tempoPreparo, porcoes, dificuldade, chefs } = request.body

  if (!titulo) {
    response.status(400).json({ mensagem: "O campo titulo não pode ser vazio" })
    return
  }
  if (!descricao) {
    response.status(400).json({ mensagem: "O campo descrição não pode ser vazio" })
    return
  }
  if (!ingredientes) {
    response.status(400).json({ mensagem: "O campo ingredientes não pode ser vazio" })
    return
  }
  if (!modoPreparo) {
    response.status(400).json({ mensagem: "O campo modo de preparo não pode ser vazio" })
    return
  }
  if (!tempoPreparo) {
    response.status(400).json({ mensagem: "O campo tempo de preparo não pode ser vazio" })
    return
  }
  if (!porcoes) {
    response.status(400).json({ mensagem: "O campo porções não pode ser vazio" })
    return
  }
  if (!dificuldade) {
    response.status(400).json({ mensagem: "O campo dificuldade não pode ser vazio" })
    return
  }
  try {
    const chefsEncontrados = await chefeModel.findAll({
      where: {
        id: chefs
      }
    })

    if (chefsEncontrados.length !== chefs.length) {
      response.status(404).json({ mensagem: "Um ou mais IDs de chefs são inválidos ou não existem" })
      return
    }

    const receita = await receitasModel.create({
      titulo, descricao, ingredientes, modoPreparo, tempoPreparo, porcoes, dificuldade
    })

    await receita.addAutores(chefs)

    const receitaComChefs = await receitasModel.findByPk(receita.id, {
      attributes: { exclude: ["created_at", "updated_at"] },
      include: {
        model: chefeModel,
        as: "autores",
        attributes: { exclude: ["created_at", "updated_at"] },
        through: { attributes: [] }
      }
    })

    response.status(200).json({ mensagem: "Receita cadastrada", receita: receitaComChefs })
  } catch (error) {
    response.status(500).json({ mensagem: "Erro ao cadastrar receita" })
    console.log(error)
  }
}

export const listarReceitas = async (request, response) => {
  const page = parseInt(request.query.page) || 1
  const limit = parseInt(request.query.limit) || 10
  const offset = (page - 1) * limit
  const { chef } = request.query
  const whereChef = chef ? { id: chef } : undefined

  try {
    const receitas = await receitasModel.findAndCountAll({
      include: {
        model: chefeModel,
        as: 'autores',
        attributes: ['id', 'nome'],
        where: whereChef,
        required: false,
        through: { attributes: [] },
      },
      limit,
      offset,
      attributes: { exclude: ['created_at', 'updated_at'] }
    })

    const receitasFormatadas = receitas.rows.map((receita) => ({
      id: receita.id,
      titulo: receita.titulo,
      descricao: receita.descricao,
      ingredientes: receita.ingredientes,
      modoPreparo: receita.modoPreparo,
      tempoPreparo: receita.tempoPreparo,
      porcoes: receita.porcoes,
      dificuldade: receita.dificuldade,
      chefs: receita.autores.map(chefe => ({
        id: chefe.id,
        nome: chefe.nome
      }))
    }))

    const totalDePaginas = Math.ceil(receitas.count / limit)

    response.status(200).json({
      totalReceitas: receitas.count,
      totalPaginas: totalDePaginas,
      paginaAtual: page,
      receitasPorPagina: limit,
      receitas: receitasFormatadas
    })
  } catch (error) {
    console.error(error)
    response.status(500).json({ mensagem: "Erro ao listar receitas" })
  }
}

export const buscarReceita = async (request, response) => {
  const { id } = request.params

  if (!id) {
    response.status(400).json({ mensagem: "Id obrigatório" })
    return
  }

  try {
    const receita = await receitasModel.findByPk(id, {
      attributes: { exclude: ["created_at", "updated_at"] },
      include: {
        model: chefeModel,
        as: 'autores',
        through: { attributes: [] },
        attributes: { exclude: ["created_at", "updated_at"] },
      },
    })

    if (!receita) {
      response.status(404).json({ mensagem: "Receita não encontrada" })
      return
    }

    response.status(200).json(receita)
  } catch (error) {
    response.status(500).json({ mensagem: "Erro interno ao buscar receita" })
    console.log(error)
  }
}

export const atualizarReceita = async (request, response) => {
  try {
    const { id } = request.params
    const { titulo, descricao, ingredientes, modoPreparo, tempoPreparo, porcoes, dificuldade } = request.body
    const atualizarReceita = await receitasModel.findByPk(id)

    if (atualizarReceita) {
      atualizarReceita.titulo = titulo
      atualizarReceita.descricao = descricao
      atualizarReceita.ingredientes = ingredientes
      atualizarReceita.modoPreparo = modoPreparo
      atualizarReceita.tempoPreparo = tempoPreparo
      atualizarReceita.porcoes = porcoes
      atualizarReceita.dificuldade = dificuldade
      await atualizarReceita.save()
      response.status(200).json(atualizarReceita)
    } else {
      response.status(404).json({ mensagem: 'Receita não encontrada' })
    }
  } catch (error) {
    response.status(500).json({ mensagem: 'Erro ao atualizar receita' })
  }
}

export const deletarReceita = async (request, response) => {
  try {
    const { id } = request.params
    const deletarReceita = await receitasModel.findByPk(id)
    if (deletarReceita) {
      await deletarReceita.destroy()
      response.status(204).send()
    } else {
      response.status(404).json({ mensagem: 'Erro ao deletar receita' })
    }
  } catch (error) {
    response.status(500).json({ mensagem: 'Erro interno ao deletar receita' })
    console.log(error)
  }
}

export const cadastrarCapaReceita = async (request, response) => {
  const { id } = request.params
  const { filename, path: arquivoPath } = request.file

  if (!id) {
    response.status(400).json({ mensagem: "O ID é obrigatório" })
    return
  }

  try {
    const receita = await receitasModel.findByPk(id)

    if (!receita) {
      response.status(404).json({ mensagem: "Receita não existe" })
      return
    }

    receita.imagemPrato = filename
    receita.imagem_url = arquivoPath

    await receita.save()

    response.status(200).json({ mensagem: "Capa cadastrada", filename, path: arquivoPath })
  } catch (error) {
    console.log(error)
    response.status(500).json({ mensagem: "Erro interno ao cadastrar capa" })
  }
}

export const buscarImagemCapa = async (request, response) => {
  const { filename } = request.params

  if (!filename) {
    response.status(400).json({ mensagem: "filename é obrigatório" })
    return
  }

  try {
    const receita = await receitasModel.findOne({
      where: {
        imagem_capa: filename
      }
    })

    if (!receita) {
      response.status(404).json({ mensagem: "Capa de receita não encontrada" })
      return
    }

    const caminhoDaImagem = path.join(__dirname, '../../public/livro/', filename)

    response.status(200).sendFile(caminhoDaImagem)
  } catch (error) {
    console.log(error)
    response.status(500).json({ mensagem: "Erro interno ao buscar capa da receita" })
  }
}
