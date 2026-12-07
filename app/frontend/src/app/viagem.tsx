import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, lugaresLivres, mascararHoraDigitada } from '../modelos';

export default function DetalhesViagem() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { usuario, viagens, passagens, onibus, rotas, comprar, atualizarViagem } = useDigiBus();
  const [nome, setNome] = useState(usuario?.perfil === 'cliente' ? usuario.nome : '');
  const [telefone, setTelefone] = useState(usuario?.perfil === 'cliente' ? usuario.telefone : '');
  const [motivo, setMotivo] = useState('');
  const [horario, setHorario] = useState('');
  const [mensagem, setMensagem] = useState('');
  if (!usuario) return null;
  const viagem = viagens.find(item => String(item.id) === id);
  const rota = rotas.find(item => item.id === viagem?.rotaId);
  const veiculo = onibus.find(item => item.id === viagem?.onibusId);
  if (!viagem || !rota || !veiculo) return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo}><Text style={estilos.texto}>Viagem não encontrada.</Text><Botao titulo="Voltar às viagens" aoPressionar={() => router.replace('/viagens')} /></ScrollView>;
  const usuarioAtual = usuario;
  const viagemAtual = viagem;
  const livres = lugaresLivres(viagemAtual, veiculo, passagens);
  function registrarPassagem() {
    const resultado = comprar(viagemAtual.id, nome, telefone);
    setMensagem(resultado ?? 'Passagem registrada com sucesso.');
    if (!resultado) {
      setNome(usuarioAtual.perfil === 'cliente' ? usuarioAtual.nome : '');
      setTelefone(usuarioAtual.perfil === 'cliente' ? usuarioAtual.telefone : '');
    }
  }
  function registrarOcorrencia(status: 'atrasada' | 'cancelada') {
    const resultado = atualizarViagem(viagemAtual.id, status, motivo, horario);
    setMensagem(resultado ?? (status === 'atrasada' ? 'Atraso registrado.' : 'Viagem cancelada.'));
    if (!resultado) {
      setMotivo('');
      setHorario('');
    }
  }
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
      <Text style={estilos.detalhe}>Preencha os dados do passageiro para reservar o próximo assento disponível ({livres} livre(s)).</Text>
      <View style={estilos.linha}><Campo rotulo="Nome do passageiro" value={nome} onChangeText={setNome} /><Campo rotulo="Telefone do passageiro" value={telefone} onChangeText={setTelefone} keyboardType="phone-pad" /></View>
      <View style={estilos.linha}><Botao titulo="Registrar passagem" aoPressionar={registrarPassagem} /></View>
    </Cartao>}
    {usuario.perfil === 'atendente' && <Cartao>
      <Text style={estilos.subtitulo}>Registrar ocorrência</Text><Text style={estilos.detalhe}>Informe o motivo; para atraso, digite o novo horário de chegada usando apenas números.</Text>
      <View style={estilos.linha}><Campo rotulo="Motivo da ocorrência" value={motivo} onChangeText={setMotivo} placeholder="Informe o motivo" /><Campo rotulo="Nova chegada prevista" value={horario} onChangeText={texto => setHorario(mascararHoraDigitada(texto))} placeholder="HH:MM" keyboardType="numeric" /></View>
      <View style={estilos.linha}><Botao titulo="Registrar atraso" aoPressionar={() => registrarOcorrencia('atrasada')} /><Botao titulo="Cancelar viagem" secundario aoPressionar={() => registrarOcorrencia('cancelada')} /></View>
    </Cartao>}
    {mensagem ? <View style={estilos.avisoCaixa}><Text style={estilos.aviso}>{mensagem}</Text></View> : null}
  </ScrollView>;
}
