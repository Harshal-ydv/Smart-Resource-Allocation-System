import { DataTypes } from 'sequelize';
import { sequelize } from '../db.js';

const Incident = sequelize.define(
  'Incident',
  {
    id: {
      type: DataTypes.UUID,
      defaultValue: DataTypes.UUIDV4,
      primaryKey: true,
    },
    whatsapp_from: DataTypes.STRING(40),
    image_url: DataTypes.TEXT,
    caption: DataTypes.TEXT,
    need_type: DataTypes.STRING(50),
    severity: DataTypes.INTEGER,
    people_affected: DataTypes.INTEGER,
    location: {
      type: DataTypes.GEOGRAPHY('POINT', 4326),
      allowNull: false,
    },
    city: DataTypes.STRING(100),
    state: DataTypes.STRING(100),
    summary: DataTypes.TEXT,
    urgency_reason: DataTypes.TEXT,
    priority_score: DataTypes.FLOAT,
    priority_label: DataTypes.STRING(20),
    status: {
      type: DataTypes.STRING(20),
      defaultValue: 'reported',
    },
    assigned_volunteer_id: DataTypes.UUID,
    proof_image_url: DataTypes.TEXT,
    reporter_reliability: {
      type: DataTypes.FLOAT,
      defaultValue: 1,
    },
    resolved_at: DataTypes.DATE,
    response_time_minutes: DataTypes.INTEGER,
  },
  {
    tableName: 'incidents',
    underscored: true,
    createdAt: 'created_at',
    updatedAt: false,
  }
);

export default Incident;
