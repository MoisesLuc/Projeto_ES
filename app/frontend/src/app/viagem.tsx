import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';
import { onibus, rotas } from '../dados';
import { formatarData, lugaresLivres } from '../modelos';

export default function DetalhesViagem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, viagens, passagens } = useDigiBus();
  const [nome, setNome] = useState(usuario?.perfil === 'cliente' ? usuario.nome : '');
  const [telefone, setTelefone] = useState(usuario?.perfil === 'cliente' ? usuario.telefone : '');
  const [motivo, setMotivo] = useState('');
  const [horario, setHorario] = useState('');
  if (!usuario) return null;
  const viagem = viagens.find(item => String(item.id) === id);
  const rota = rotas.find(item => item.id === viagem?.rotaId);
  const veiculo = onibus.find(item => item.id === viagem?.onibusId);
  if (!viagem || !rota || !veiculo) return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo}><Text style={estilos.texto}>Viagem não encontrada.</Text><Botao titulo="Voltar às viagens" aoPressionar={() => router.replace('/viagens')} /></ScrollView>;
  const livres = lugaresLivres(viagem, veiculo, passagens);
  return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
    <Cabecalho titulo="Detalhes da viagem" descricao={`${rota.cidadeOrigem} → ${rota.cidadeDestino}`}
      acao={<Botao titulo="Voltar às viagens" secundario aoPressionar={() => router.navigate('/viagens')} />} />
    <Cartao>
      <View style={estilos.cabecalho}><Text style={estilos.subtitulo}>Informações da viagem</Text><Etiqueta texto={viagem.status} /></View>
      <View style={estilos.linha}>
        <View style={estilos.colunaLista}><Text style={estilos.detalhe}>Trajeto</Text><Text style={estilos.texto}>{rota.cidadeOrigem} → {rota.cidadeDestino}</Text></View>
        <View style={estilos.colunaLista}><Text style={estilos.detalhe}>Data e horários</Text><Text style={estilos.texto}>{formatarData(viagem.data)} · {viagem.horarioPartida} – {viagem.horarioChegadaPrevisto}</Text></View>
        <View style={estilos.colunaLista}><Text style={estilos.detalhe}>Ônibus</Text><Text style={estilos.texto}>{veiculo.modelo} · {veiculo.placa}</Text></View>
        <View style={estilos.colunaLista}><Text style={estilos.detalhe}>Ocupação</Text><Text style={estilos.texto}>{veiculo.capacidade - livres} de {veiculo.capacidade} · {livres} livres</Text></View>
      </View>
      <Text style={estilos.detalhe}>Paradas: {rota.paradas.join(', ') || 'Sem paradas'}{viagem.motivo ? `\nMotivo: ${viagem.motivo}` : ''}</Text>
    </Cartao>
    
    {usuario.perfil !== 'administrador' && <Cartao>
      <Text style={estilos.subtitulo}>{usuario.perfil === 'atendente' ? 'Registrar venda no balcão' : 'Solicitar passagem'}</Text>
      <Text style={estilos.detalhe}>Preencha os dados do passageiro. O registro estará disponível em uma próxima versão.</Text>
      <View style={estilos.linha}><Campo rotulo="Nome do passageiro" value={nome} onChangeText={setNome} /><Campo rotulo="Telefone do passageiro" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" /></View>
      <View style={estilos.linha}><Botao titulo="Registrar passagem" desabilitado /></View>
    </Cartao>}
    {usuario.perfil === 'atendente' && <Cartao>
      <Text style={estilos.subtitulo}>Registrar ocorrência</Text><Text style={estilos.detalhe}>Campos previstos para atraso ou cancelamento da viagem.</Text>
      <View style={estilos.linha}><Campo rotulo="Motivo da ocorrência" value={motivo} onChangeText={setMotivo} placeholder="Informe o motivo" /><Campo rotulo="Nova chegada prevista" value={horario} onChangeText={setHorario} placeholder="HH:MM" /></View>
      <View style={estilos.linha}><Botao titulo="Registrar atraso" desabilitado /><Botao titulo="Cancelar viagem" secundario desabilitado /></View>
    </Cartao>}
  </ScrollView>;
}
