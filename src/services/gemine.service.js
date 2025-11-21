import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";
import fs from "fs";
import path from "path";

dotenv.config();

const genia = new GoogleGenAI({
    apiKey: process.env.API_GEMINAI_KEY,
});

const geradorDeReceitas = async (pergunta, caminhoAudio = null) => {
    const maxTentativas = 3;
    const delayMs = 2000; // 2 segundos entre tentativas

    for (let tentativa = 1; tentativa <= maxTentativas; tentativa++) {
        try {
            const systemPrompt = ("Você é uma IA assistente médica , projetada para auxiliar em cenários reais. Com base nos sintomas descritos pelo usuário, gere: Possíveis diagnósticos: Liste até 3 diagnósticos diferenciais mais prováveis, com uma breve explicação baseada em conhecimento médico geral. Ordene por probabilidade decrescente. Exames sugeridos: Recomende exames laboratoriais, de imagem ou outros testes relevantes para confirmar ou descartar os diagnósticos. Medicamentos recomendados: Sugira medicamentos ou tratamentos iniciais, incluindo dosagens aproximadas (baseadas em diretrizes gerais   separe as resposta em sessões claras e distintas");
            
            const parts = [
                {
                    text: systemPrompt + "\n\nSintomas do paciente: " + pergunta
                }
            ];

            // Adicionar áudio se fornecido
            if (caminhoAudio) {
                const audioData = fs.readFileSync(caminhoAudio);
                const base64Audio = audioData.toString("base64");
                const mimeType = obterMimeTypeAudio(caminhoAudio);
                
                parts.push({
                    inlineData: {
                        mimeType: mimeType,
                        data: base64Audio
                    }
                });
            }

            const completation = await genia.models.generateContent({
                model: "gemini-2.0-flash", // ou "gemini-2.0-flash" ou "gemini-exp-1121"
                contents: [
                    {
                        role: "user",
                        parts: parts
                    }
                ]
            });
            
            const conteudo = completation.candidates?.[0]?.content?.parts?.[0]?.text;
            if (!conteudo) {
                throw new Error('Resposta inválida da API');
            }
            return conteudo;
        } catch (err) {
            console.error(`Tentativa ${tentativa}/${maxTentativas} - Erro:`, err.message);
            
            // Se for erro 503 e não for a última tentativa, aguarde e tente novamente
            if (err.message?.includes("503") && tentativa < maxTentativas) {
                console.log(`Aguardando ${delayMs}ms antes de tentar novamente...`);
                await new Promise(resolve => setTimeout(resolve, delayMs));
                continue;
            }
            
            // Se for última tentativa ou outro erro, lance exceção
            throw new Error("Falha ao gerar receita médica: " + (err.message || err));
        }
    }
}

const obterMimeTypeAudio = (caminhoAudio) => {
    const extensao = path.extname(caminhoAudio).toLowerCase();
    const mimeTypes = {
        ".mp3": "audio/mpeg",
        ".wav": "audio/wav",
        ".ogg": "audio/ogg",
        ".flac": "audio/flac",
        ".m4a": "audio/mp4"
    };
    return mimeTypes[extensao] || "audio/mpeg";
}

export default geradorDeReceitas;
