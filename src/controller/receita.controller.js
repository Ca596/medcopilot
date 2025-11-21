import fs from "fs";
import geradorDeReceitas from "../services/gemine.service.js";

export const criarReceita = async (req, res) => {
    try {
        console.log("---- [criarReceita] ----");
        console.log("Método:", req.method);
        console.log("Rota:", req.path);
        console.log("Body recebido:", req.body);
        console.log("Arquivo recebido:", req.file?.path || "nenhum");

        const pergunta = req.body.pergunta?.trim();
        const caminhoAudio = req.file?.path || null;

        // Validação da pergunta
        if (!pergunta || pergunta.length < 2) {
            if (caminhoAudio) fs.unlink(caminhoAudio, () => {});
            return res.status(400).json({
                error: "A pergunta é obrigatória."
            });
        }

        // Valida que o arquivo é realmente áudio (opcional)
        if (caminhoAudio && !req.file.mimetype.startsWith("audio/")) {
            fs.unlink(caminhoAudio, () => {}); // remove arquivo inválido
            return res.status(400).json({
                error: "O arquivo enviado não é um áudio válido."
            });
        }

        // Chama o gerador com texto + áudio
        const resposta = await geradorDeReceitas(pergunta, caminhoAudio);

        // Remove o arquivo temporário após uso
        if (caminhoAudio) {
            fs.unlink(caminhoAudio, (err) => {
                if (err) console.warn("Falha ao deletar arquivo temporário:", err);
            });
        }

        return res.json({ resposta });

    } catch (err) {
        console.error("Erro ao criar receita:", err);

        return res.status(500).json({
            error: "Erro ao gerar a resposta. Tente novamente mais tarde."
        });
    }
};
