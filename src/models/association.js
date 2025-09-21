import chefeModel from "./chefeModel.js";
import receitasModel from "./receitasModel.js";
import favoritosModel from "./favoritosModel.js";


chefeModel.belongsToMany(receitasModel, {
    through: 'autores_receitas',
    foreignKey: 'autor_id',
    otherKey: 'receita_id',
    as: 'receitasCriadas'
});

receitasModel.belongsToMany(chefeModel, {
    through: 'autores_receitas',
    foreignKey: 'receita_id',
    otherKey: 'autor_id',
    as: 'autores'
});


chefeModel.belongsToMany(receitasModel, {
    through: favoritosModel,
    foreignKey: 'chefeId',
    otherKey: 'receitaId',
    as: 'receitasFavoritas'
});

receitasModel.belongsToMany(chefeModel, {
    through: favoritosModel,
    foreignKey: 'receitaId',
    otherKey: 'chefeId',
    as: 'chefesQueFavoritaram'
});

favoritosModel.belongsTo(chefeModel, {
    foreignKey: "chefeId",
    as: "chefe"
});


favoritosModel.belongsTo(receitasModel, {
    foreignKey: "receitaId",
    as: "receita"
});

export { chefeModel, receitasModel, favoritosModel };
