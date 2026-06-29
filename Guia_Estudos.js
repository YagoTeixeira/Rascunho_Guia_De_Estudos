import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet } from "react-native";

// Lista de áreas de conhecimento com guias pré-definidos.
export const areasDoConhecimento = [ 
  {
    id: "matematica",
    nome: "Matemática",
    guia:
      "Matemática a seguir:\n1. razão e proporção\n2. função do primeiro grau\n3. geometria plana\n4. progressão aritmética",
  },
  {
    id: "fisica",
    nome: "Física",
    guia:
      "Física a seguir:\n1. cinemática e leis de Newton\n2. trabalho, energia e potência\n3. eletrostática e corrente contínua\n4. ondas e óptica",
  },
  {
    id: "quimica",
    nome: "Química",
    guia:
      "Química a seguir:\n1. ligações químicas e tabela periódica\n2. estequiometria e reações\n3. átomos e moléculas\n4. solubilidade e equilíbrio",
  },
  {
    id: "historia",
    nome: "História",
    guia:
      "História a seguir:\n1. história do Brasil e república\n2. idade média e moderna\n3. guerras mundiais\n4. Brasil contemporâneo",
  },
  {
    id: "filosofia",
    nome: "Filosofia",
    guia:
      "Filosofia a seguir:\n1. ética e política\n2. pensamento filosófico e correntes\n3. filosofia da ciência\n4. filosofia social e moral",
  },
  {
    id: "biologia",
    nome: "Biologia",
    guia:
      "Biologia a seguir:\n1. citologia e histologia\n2. genética básica\n3. ecologia e meio ambiente\n4. evolução e biodiversidade",
  },
]; 

export default function ListaScreen({ navigation }) {
  const [areasAbertas, setAreasAbertas] = useState({});
  const [topicosConcluidos, setTopicosConcluidos] = useState({});

  const alternarArea = (id) => { 
    setAreasAbertas((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const parsearAssuntos = (area) => {
    if (!area?.guia) return [];
    return area.guia
      .split("\n") 
      .slice(1)
      .map((line) => line.replace(/^\s*\d+\.\s*/, "").trim())
      .filter(Boolean);
  };

  const alternarTopico = (areaId, topico) => {
    setTopicosConcluidos((prev) => {
      const atual = prev[areaId] || [];
      const existe = atual.includes(topico);
      const proximo = existe ? atual.filter((t) => t !== topico) : [...atual, topico];
      return { ...prev, [areaId]: proximo };
    });
  };

  const resetarProgresso = (areaId) => {
    setTopicosConcluidos((prev) => ({ ...prev, [areaId]: [] }));
  };

  // Usamos TouchableOpacity direto para simplicidade; variantes controlam estilo

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Guia de Estudos</Text>
      <Text style={styles.subtitulo}>Use o botão abaixo para abrir a agenda.</Text>

      <View style={styles.containerAgenda}>
        <TouchableOpacity
          onPress={() => navigation.navigate("Detalhes")}
          style={styles.botaoAcao}
          activeOpacity={0.8}
        >
          <Text style={styles.textoBotaoAcao}>Agenda</Text>
        </TouchableOpacity>
      </View>

      {areasDoConhecimento.map((area) => { 
        const topicos = parsearAssuntos(area);
        const concluidos = topicosConcluidos[area.id] || [];
        const qtdConcluidos = concluidos.length;
        const total = topicos.length;
        const progresso = total === 0 ? 0 : Math.round((qtdConcluidos / total) * 100);

        return (
          <View key={area.id} style={styles.cartao}>
            <Text style={styles.tituloItem}>{area.nome}</Text>

            <View style={styles.envolturaProgresso}>
              <View style={styles.linhaProgresso}>
                <View style={[styles.preenchimentoProgresso, { width: `${progresso}%` }]} />
                <Text style={styles.rotuloProgresso}>{progresso}%</Text>
              </View>
              <Text style={styles.textoProgresso}>{qtdConcluidos} de {total} tópicos concluídos</Text>
            </View>

            {areasAbertas[area.id] && (
              <>
                {topicos.map((topico) => (
                  <TouchableOpacity
                    key={topico}
                    onPress={() => alternarTopico(area.id, topico)}
                    style={styles.linhaTopico}
                    activeOpacity={0.7}
                  >
                    <View style={styles.caixa}>
                      <Text>{concluidos.includes(topico) ? "✅" : "⬜"}</Text>
                    </View>
                    <Text style={concluidos.includes(topico) ? styles.textoTopicoConcluido : styles.guia}>{topico}</Text>
                  </TouchableOpacity>
                ))}

                <View style={styles.botoesCartao}>
                  <TouchableOpacity
                    onPress={() => resetarProgresso(area.id)}
                    style={[styles.botaoAcao, styles.botaoAcaoSecundario]}
                    activeOpacity={0.8}
                  >
                    <Text style={[styles.textoBotaoAcao, styles.textoBotaoAcaoSecundario]}>Resetar</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}

            <TouchableOpacity
              onPress={() => alternarArea(area.id)}
              style={[styles.botaoAcao, styles.botaoAcaoSecundario]}
              activeOpacity={0.8}
            >
              <Text style={[styles.textoBotaoAcao, styles.textoBotaoAcaoSecundario]}>{areasAbertas[area.id] ? "Esconder" : "Mostrar"}</Text>
            </TouchableOpacity>
          </View>
        );
      })}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteudo: {
    padding: 20,
    backgroundColor: "#050c18",
  },
  titulo: {
    fontSize: 28,
    fontWeight: "900",
    marginBottom: 8,
    color: "#f7fbff",
  },
  subtitulo: {
    fontSize: 16,
    marginBottom: 20,
    color: "#b2c7ff",
    lineHeight: 22,
  },
  containerAgenda: {
    marginBottom: 24,
    alignItems: "flex-start",
  },
  cartao: {
    marginBottom: 18,
    padding: 18,
    borderRadius: 18,
    backgroundColor: "rgba(14, 31, 60, 0.95)",
    borderWidth: 1,
    borderColor: "rgba(94, 147, 255, 0.2)",
  },
  tituloItem: {
    fontSize: 20,
    marginBottom: 14,
    color: "#e9f1ff",
    fontWeight: "800",
  },
  guia: {
    marginBottom: 12,
    fontSize: 16,
    lineHeight: 26,
    color: "#d7e1ff",
  },
  envolturaProgresso: {
    marginBottom: 14,
  },
  linhaProgresso: {
    height: 28,
    backgroundColor: "rgba(255, 255, 255, 0.08)",
    borderRadius: 14,
    overflow: "hidden",
    marginBottom: 10,
    justifyContent: "center",
  },
  preenchimentoProgresso: {
    height: "100%",
    backgroundColor: "#4d7cff",
    position: "absolute",
    left: 0,
    top: 0,
    borderRadius: 14,
  },
  rotuloProgresso: {
    fontSize: 12,
    color: "#f7fbff",
    fontWeight: "700",
    alignSelf: "center",
    zIndex: 1,
  },
  textoProgresso: {
    fontSize: 14,
    color: "#a9c0ff",
    marginTop: 4,
  },
  linhaTopico: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: "rgba(255,255,255,0.04)",
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.14)",
  },
  linhaTopicoPressionado: {
    backgroundColor: "rgba(255,255,255,0.12)",
  },
  caixa: {
    width: 32,
    height: 32,
    alignItems: "center",
    justifyContent: "center",
    marginRight: 12,
    borderRadius: 10,
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  textoTopicoConcluido: {
    marginBottom: 0,
    fontSize: 16,
    lineHeight: 26,
    color: "#7d8dbf",
    textDecorationLine: "line-through",
  },
  botoesCartao: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: 12,
    marginBottom: 8,
  },
  botaoAcao: {
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    backgroundColor: "#3f6bff",
    shadowColor: "#3658d7",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 12,
    elevation: 6,
  },
  botaoAcaoSecundario: {
    backgroundColor: "rgba(78, 116, 255, 0.16)",
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.45)",
  },
  textoBotaoAcao: {
    color: "#f7fbff",
    fontSize: 15,
    fontWeight: "700",
    textAlign: "center",
  },
  textoBotaoAcaoSecundario: {
    color: "#c4d4ff",
  },
});
