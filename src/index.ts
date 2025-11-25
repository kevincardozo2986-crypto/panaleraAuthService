import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import authRoutes from './routes/auth.routes';
import { swaggerUi, swaggerSpec } from "./config/swagger";




dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

//swagger
app.use("/api/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Rutas
app.get('/', (req, res) => {
  res.json({ message: 'Auth Service funcionando!' });
});

// Rutas de autenticación
app.use('/api/auth', authRoutes);

// Servidor
app.listen(PORT, () => {
  console.log(` Auth Service corriendo en http://localhost:${PORT}`);
  console.log(` Documentación en http://localhost:${PORT}/api/docs`);
});
