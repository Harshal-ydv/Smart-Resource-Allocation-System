import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

const Volunteer = sequelize.define(
  'Volunteer',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    name: DataTypes.STRING(100),
    phone: DataTypes.STRING(20),
    skills: DataTypes.ARRAY(DataTypes.TEXT),
    location: {
      type: DataTypes.GEOGRAPHY('POINT', 4326),
      allowNull: false,
    },
    city: DataTypes.STRING(100),
    availability: {
      type: DataTypes.BOOLEAN,
      defaultValue: true,
    },
    reliability_score: {
      type: DataTypes.FLOAT,
      defaultValue: 1,
    },
    tasks_completed: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
    tasks_accepted: {
      type: DataTypes.INTEGER,
      defaultValue: 0,
    },
  },
  {
    tableName: 'volunteers',
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

export default Volunteer;
