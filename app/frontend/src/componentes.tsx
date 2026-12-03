import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';

export const cores = {
  azul: '#2059a4', azulEscuro: '#142f4b', barra: '#102d46', fundo: '#f3f6f9',
  texto: '#22354a', cinza: '#67788a', borda: '#dce4ec', vermelho: '#b93240',
  verde: '#167d55', laranja: '#a6630a',
};

export function Cartao({ children }: { children: React.ReactNode }) {
  return <View style={estilos.cartao}>{children}</View>;
}

export function Botao({ titulo, aoPressionar, secundario = false, desabilitado = false }: {
  titulo: string; aoPressionar?: () => void; secundario?: boolean; desabilitado?: boolean;
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{ disabled: desabilitado }} disabled={desabilitado}
    onPress={aoPressionar} style={({ pressed }) => [estilos.botao, secundario && estilos.botaoSecundario, desabilitado && estilos.desabilitado, pressed && estilos.pressionado]}>
    <Text style={[estilos.textoBotao, secundario && estilos.textoSecundario]}>{titulo}</Text>
  </Pressable>;
}

export function Campo({ rotulo, ...props }: TextInputProps & { rotulo: string }) {
  return <View style={estilos.grupo}>
    <Text style={estilos.rotulo}>{rotulo}</Text>
    <TextInput accessibilityLabel={rotulo} placeholderTextColor="#8794a3" {...props} style={[estilos.campo, props.style]} />
  </View>;
}

export function Cabecalho({ titulo, descricao, acao }: { titulo: string; descricao: string; acao?: React.ReactNode }) {
  return <View style={estilos.cabecalho}>
    <View style={{ flex: 1, minWidth: 200 }}>
      <Text style={estilos.titulo}>{titulo}</Text>
      <Text style={estilos.detalhe}>{descricao}</Text>
    </View>
    {acao}
  </View>;
}

export function Etiqueta({ texto }: { texto: string }) {
  const cor = ['normal', 'ativa', 'ativo'].includes(texto.toLowerCase()) ? cores.verde
    : ['cancelada', 'cancelado', 'inativo'].includes(texto.toLowerCase()) ? cores.vermelho : cores.laranja;
  return <View style={[estilos.etiqueta, { backgroundColor: `${cor}18` }]}>
    <Text style={{ color: cor, fontSize: 12, fontWeight: '700', textTransform: 'capitalize' }}>{texto}</Text>
  </View>;
}

export const estilos = StyleSheet.create({
  pagina: { flex: 1, backgroundColor: cores.fundo },
  conteudo: { padding: 24, paddingBottom: 48, gap: 20 },
  cartao: { backgroundColor: '#fff', borderRadius: 8, padding: 20, gap: 12, borderWidth: 1, borderColor: cores.borda },
  cabecalho: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 16 },
  titulo: { fontSize: 26, fontWeight: '700', color: cores.azulEscuro, marginBottom: 5 },
  subtitulo: { fontSize: 17, fontWeight: '700', color: cores.azulEscuro },
  texto: { fontSize: 15, color: cores.texto, lineHeight: 22 },
  detalhe: { fontSize: 14, color: cores.cinza, lineHeight: 21 },
  destaque: { fontSize: 15, color: cores.azul, fontWeight: '700' },
  aviso: { fontSize: 14, color: '#76541c', lineHeight: 21 },
  avisoCaixa: { backgroundColor: '#fff8e9', borderColor: '#f2dfa9', borderWidth: 1, borderRadius: 7, padding: 13 },
  botao: { backgroundColor: cores.azul, borderRadius: 6, paddingHorizontal: 16, paddingVertical: 11, minHeight: 44, justifyContent: 'center', alignItems: 'center' },
  botaoSecundario: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#bdcbd9' },
  textoBotao: { color: '#fff', fontSize: 14, fontWeight: '700', textAlign: 'center' },
  textoSecundario: { color: cores.azulEscuro },
  pressionado: { opacity: 0.75 },
  desabilitado: { opacity: 0.5 },
  grupo: { gap: 6, flexGrow: 1, flexBasis: 200 },
  rotulo: { color: cores.texto, fontSize: 14, fontWeight: '600' },
  campo: { backgroundColor: '#fff', borderWidth: 1, borderColor: '#c4d0dc', borderRadius: 6, paddingHorizontal: 12, paddingVertical: 10, minHeight: 44, fontSize: 15, color: cores.texto },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  etiqueta: { alignSelf: 'flex-start', borderRadius: 4, paddingHorizontal: 9, paddingVertical: 4 },
  separador: { height: 1, backgroundColor: cores.borda },
  lista: { backgroundColor: '#fff', borderRadius: 8, borderWidth: 1, borderColor: cores.borda, overflow: 'hidden' },
  linhaLista: { padding: 16, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', gap: 14, borderBottomWidth: 1, borderColor: cores.borda },
  colunaLista: { flexGrow: 1, flexBasis: 140 },
});
