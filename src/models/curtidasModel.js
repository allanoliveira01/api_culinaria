    import { DataTypes } from "sequelize";
import { conn } from "../config/sequelize.js";

const curtidasModel = conn.define(
  "favoritos",
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    usuarioId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
    receitaId: {
      type: DataTypes.UUID,
      allowNull: false,
    },
  },
  {
    tableName: "favoritos",
    timestamps: true,
    createdAt: "createdAt",
    updatedAt: "updatedAt",
  }
);

export default curtidasModel;
