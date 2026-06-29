import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { areasDoConhecimento } from "./Guia_Estudos";

function hoje() {
  const agora = new Date();
  const ano = agora.getFullYear();
  const mes = String(agora.getMonth() + 1).padStart(2, "0");
  const dia = String(agora.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formatarDataBR(data) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function obterRotuloMes(data) {
  return data.toLocaleDateString("pt-BR", {
    month: "long",
    year: "numeric",
  });
}

function obterCalendarioMes(ano, mes) {
  const primeiroDia = new Date(ano, mes, 1);
  const ultimoDia = new Date(ano, mes + 1, 0);
  const diaSemana = primeiroDia.getDay();
  const totalDias = ultimoDia.getDate();

  const semanas = [];
  let semana = Array(7).fill(null);
  let dia = 1;

  for (let i = diaSemana; i < 7; i++) {
    semana[i] = dia;
    dia++;
  }
  semanas.push(semana);

  while (dia <= totalDias) {
    semana = Array(7).fill(null);
    for (let i = 0; i < 7 && dia <= totalDias; i++) {
      semana[i] = dia;
      dia++;
    }
    semanas.push(semana);
  }

  return semanas;
}

function parsearAssuntosArea(area) {
  if (!area?.guia) return [];
  const linhas = area.guia.split("\n");
  linhas.shift();
  const assuntos = [];
  for (const linha of linhas) {
    const topico = linha.replace(/^\s*\d+\.\s*/, "").trim();
    if (topico) assuntos.push(topico);
  }
  return assuntos;
}

const armazenamentoAgenda = {};

function obterEntradasPorData(data) {
  return armazenamentoAgenda[data] || {};
}

function salvarEntradasPorData(data, entradas) {
  armazenamentoAgenda[data] = entradas;
}

export default function DetalhesTela({ navigation }) {
  const [dataSelecionada, setDataSelecionada] = useState(hoje());
  const [mesVisivel, setMesVisivel] = useState(() => {
    const [ano, mes] = hoje().split("-");
    return { ano: Number(ano), mes: Number(mes) - 1 };
  });
  const [topicosPorArea, setTopicosPorArea] = useState({});
  const [mostrarCalendario, setMostrarCalendario] = useState(false);
  const [areaSelecionadaId, setAreaSelecionadaId] = useState(null);

  useEffect(() => {
    const salvos = obterEntradasPorData(dataSelecionada);
    setTopicosPorArea(salvos);
    setAreaSelecionadaId(null);
    setMostrarCalendario(false);
    const [ano, mes] = dataSelecionada.split("-");
    setMesVisivel({ ano: Number(ano), mes: Number(mes) - 1 });
  }, [dataSelecionada]);

  const areaSelecionada = areasDoConhecimento.find(
    (a) => a.id === areaSelecionadaId
  );

  const semanas = obterCalendarioMes(mesVisivel.ano, mesVisivel.mes);

  function alternarTopico(areaId, topico) {
    const topicosAtuais = topicosPorArea[areaId] || [];
    const jaTem = topicosAtuais.includes(topico);
    const novosTopicos = { ...topicosPorArea };

    if (jaTem) {
      novosTopicos[areaId] = topicosAtuais.filter((t) => t !== topico);
    } else {
      novosTopicos[areaId] = [...topicosAtuais, topico];
    }

    setTopicosPorArea(novosTopicos);
    salvarEntradasPorData(dataSelecionada, novosTopicos);
  }

  function mudarMes(direcao) {
    const novaData = new Date(mesVisivel.ano, mesVisivel.mes + direcao, 1);
    setMesVisivel({ ano: novaData.getFullYear(), mes: novaData.getMonth() });
  }

  const nomesDias = ["D", "S", "T", "Q", "Q", "S", "S"];

  return (
    <ScrollView contentContainerStyle={styles.conteudo}>
      <Text style={styles.titulo}>Agenda de Estudos</Text>

      <Text style={styles.rotulo}>Pesquisar data</Text>
      <TouchableOpacity onPress={() => setMostrarCalendario((v) => !v)}>
        <TextInput
          style={styles.entradaBusca}
          value={formatarDataBR(dataSelecionada)}
          placeholder="Clique para ver o calendário"
          editable={false}
          pointerEvents="none"
        />
      </TouchableOpacity>

      {mostrarCalendario && (
        <View style={styles.calendarioContainer}>
          <View style={styles.cabecalhoCalendario}>
            <TouchableOpacity
              onPress={() => mudarMes(-1)}
              style={[styles.botaoAcao, styles.botaoAcaoSecundario]}
              activeOpacity={0.85}
            >
              <Text style={[styles.textoBotaoAcao, styles.textoBotaoAcaoSecundario]}>◀</Text>
            </TouchableOpacity>
            <Text style={styles.tituloCalendario}>
              {obterRotuloMes(new Date(mesVisivel.ano, mesVisivel.mes, 1))}
            </Text>
            <TouchableOpacity
              onPress={() => mudarMes(1)}
              style={[styles.botaoAcao, styles.botaoAcaoSecundario]}
              activeOpacity={0.85}
            >
              <Text style={[styles.textoBotaoAcao, styles.textoBotaoAcaoSecundario]}>▶</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.linhaDiasSemana}>
            {nomesDias.map((d) => (
              <Text key={d} style={styles.rotuloDiaSemana}>{d}</Text>
            ))}
          </View>

          {semanas.map((semana, i) => (
            <View key={`sem-${i}`} style={styles.linhaSemana}>
              {semana.map((dia, j) => {
                if (!dia) return <View key={`d-${i}-${j}`} style={styles.diaVazio} />;
                const mes = String(mesVisivel.mes + 1).padStart(2, "0");
                const diaStr = String(dia).padStart(2, "0");
                const dataStr = `${mesVisivel.ano}-${mes}-${diaStr}`;
                const selecionado = dataStr === dataSelecionada;
                return (
                  <TouchableOpacity
                    key={`d-${i}-${j}`}
                    style={[styles.botaoDia, selecionado && styles.botaoDiaSelecionado]}
                    onPress={() => {
                      setDataSelecionada(dataStr);
                      setMostrarCalendario(false);
                    }}
                  >
                    <Text style={[styles.textoDia, selecionado && styles.textoDiaSelecionado]}>
                      {dia}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>
          ))}
        </View>
      )}

      <View style={styles.listaAreas}>
        <Text style={styles.tituloSecao}>Áreas de conhecimento</Text>
        {areasDoConhecimento.map((area) => (
          <TouchableOpacity
            key={area.id}
            style={[
              styles.botaoArea,
              areaSelecionadaId === area.id && styles.botaoAreaSelecionada,
            ]}
            onPress={() => setAreaSelecionadaId(area.id)}
          >
            <Text style={styles.textoBotaoArea}>{area.nome}</Text>
            <Text style={styles.contagemBotaoArea}>
              {(topicosPorArea[area.id] || []).length} selecionada(s)
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {areaSelecionada && (
        <View style={styles.containerMaterias}>
          <Text style={styles.tituloSecao}>Matérias de {areaSelecionada.nome}</Text>
          {parsearAssuntosArea(areaSelecionada).map((topico) => {
            const selecionados = topicosPorArea[areaSelecionadaId] || [];
            const marcado = selecionados.includes(topico);
            return (
              <TouchableOpacity
                key={topico}
                style={[styles.botaoTopico, marcado && styles.botaoTopicoSelecionado]}
                onPress={() => alternarTopico(areaSelecionadaId, topico)}
              >
                <Text style={[styles.textoTopico, marcado && styles.textoTopicoSelecionado]}>
                  {topico}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}

      <View style={styles.resumoCaixa}>
        <Text style={styles.tituloSecao}>
          Agenda para {formatarDataBR(dataSelecionada)}
        </Text>
        {areasDoConhecimento.map((area) => {
          const topicos = topicosPorArea[area.id] || [];
          if (topicos.length === 0) return null;
          return (
            <View key={area.id} style={styles.areaResumo}>
              <Text style={styles.tituloAreaResumo}>{area.nome}</Text>
              {topicos.map((t) => (
                <Text key={t} style={styles.topicoResumo}>• {t}</Text>
              ))}
            </View>
          );
        })}
        {areasDoConhecimento.every(
          (a) => (topicosPorArea[a.id] || []).length === 0
        ) && (
          <Text style={styles.textoSemSelecao}>
            Nenhuma matéria selecionada para essa data.
          </Text>
        )}
      </View>

      <View style={styles.botaoVoltar}>
        <TouchableOpacity
          onPress={() => navigation.goBack()}
          style={styles.botaoAcao}
          activeOpacity={0.85}
        >
          <Text style={styles.textoBotaoAcao}>Voltar para a lista</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  conteudo: {
    padding: 20,
    backgroundColor: "#050c18",
  },
  titulo: {
    fontSize: 26,
    fontWeight: "900",
    textAlign: "center",
    marginBottom: 18,
    color: "#f7fbff",
  },
  rotulo: {
    fontSize: 15,
    marginBottom: 8,
    color: "#b2c7ff",
  },
  entradaBusca: {
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.35)",
    borderRadius: 16,
    padding: 14,
    fontSize: 16,
    backgroundColor: "rgba(255,255,255,0.04)",
    color: "#f7fbff",
  },
  calendarioContainer: {
    marginVertical: 12,
    backgroundColor: "rgba(15, 28, 55, 0.95)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.24)",
    padding: 16,
  },
  cabecalhoCalendario: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 14,
  },
  tituloCalendario: {
    fontSize: 16,
    fontWeight: "700",
    color: "#e9f1ff",
  },
  linhaDiasSemana: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  rotuloDiaSemana: {
    width: 30,
    textAlign: "center",
    fontWeight: "700",
    color: "#8ca7ff",
  },
  linhaSemana: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 6,
  },
  celulaDia: {
    width: 30,
    alignItems: "center",
  },
  botaoDia: {
    width: 30,
    height: 30,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "rgba(255,255,255,0.08)",
  },
  botaoDiaSelecionado: {
    backgroundColor: "#4d7cff",
  },
  textoDia: {
    color: "#c8d8ff",
  },
  textoDiaSelecionado: {
    color: "#fff",
    fontWeight: "700",
  },
  diaVazio: {
    width: 30,
    height: 30,
  },
  listaAreas: {
    marginBottom: 20,
  },
  tituloSecao: {
    fontSize: 18,
    fontWeight: "700",
    marginBottom: 10,
    color: "#f7fbff",
  },
  botaoArea: {
    backgroundColor: "rgba(255,255,255,0.05)",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.18)",
  },
  botaoAreaSelecionada: {
    backgroundColor: "rgba(77, 124, 255, 0.18)",
    borderColor: "#4d7cff",
  },
  textoBotaoArea: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f7fbff",
  },
  contagemBotaoArea: {
    marginTop: 4,
    color: "#9db6ff",
  },
  containerMaterias: {
    marginBottom: 20,
  },
  botaoTopico: {
    backgroundColor: "rgba(255,255,255,0.04)",
    padding: 14,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.12)",
    marginBottom: 10,
  },
  botaoTopicoSelecionado: {
    backgroundColor: "#4d7cff",
    borderColor: "#2e4dc7",
  },
  textoTopico: {
    fontSize: 15,
    color: "#e9f1ff",
  },
  textoTopicoSelecionado: {
    color: "#fff",
  },
  resumoCaixa: {
    marginBottom: 20,
    padding: 18,
    backgroundColor: "rgba(15, 28, 55, 0.95)",
    borderRadius: 18,
    borderWidth: 1,
    borderColor: "rgba(77, 124, 255, 0.18)",
  },
  areaResumo: {
    marginBottom: 14,
  },
  tituloAreaResumo: {
    fontSize: 16,
    fontWeight: "700",
    color: "#f7fbff",
  },
  topicoResumo: {
    marginLeft: 10,
    fontSize: 14,
    marginTop: 4,
    color: "#cad5ff",
  },
  textoSemSelecao: {
    color: "#a3b5ff",
    fontSize: 15,
  },
  botaoVoltar: {
    marginTop: 10,
    alignItems: "flex-start",
  },
  botaoAcao: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 14,
    backgroundColor: "#3f6bff",
    borderWidth: 1,
    borderColor: "rgba(112, 151, 255, 0.35)",
  },
  botaoAcaoSecundario: {
    backgroundColor: "rgba(255,255,255,0.08)",
    borderColor: "rgba(77, 124, 255, 0.35)",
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
