import express from 'express';
import receitaRouter from './src/routes/receita.rote.js';
import cors from 'cors';

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

app.use('/api/receita', receitaRouter);

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});