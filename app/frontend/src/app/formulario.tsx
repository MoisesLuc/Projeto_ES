import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos } from '../componentes';
import { useDigiBus } from '../contexto';
import { onibus, rotas } from '../dados';
import { formatarData } from '../modelos';

type TipoFormulario = 'funcionarios' | 'onibus' | 'rotas' | 'viagens';
type Campos = { rotulo: string; valor: string; dica?: string }[];

export default function Formulario() {
  const { tipo, id } = useLocalSearchParams<{ tipo: string; id?: string }>();
  const { usuario, usuarios, viagens } = useDigiBus();
  const tipoValido = tipo === 'funcionarios' || tipo === 'onibus' || tipo === 'rotas' || tipo === 'viagens';
  const funcionario = usuarios.find(item => String(item.id) === id && item.perfil !== 'cliente');
  const veiculo = onibus.find(item => String(item.id) === id);
  const rota = rotas.find(item => String(item.id) === id);
  const viagem = viagens.find(item => String(item.id) === id);
  const rotaViagem = rotas.find(item => item.id === viagem?.rotaId);
  const onibusViagem = onibus.find(item => item.id === viagem?.onibusId);
  const camposIniciais: Campos = tipo === 'funcionarios' ? [
    { rotulo: 'Nome completo', valor: funcionario?.nome ?? '', dica: 'Nome do funcionário' },
    { rotulo: 'E-mail', valor: funcionario?.email ?? '', dica: 'email@exemplo.com' },
    { rotulo: 'Telefone', valor: funcionario?.telefone ?? '', dica: '(84) 99999-9999' },
    { rotulo: 'Perfil', valor: funcionario?.perfil ?? '', dica: 'Administrador ou atendente' },
    { rotulo: 'Situação', valor: funcionario ? (funcionario.ativo ? 'Ativo' : 'Inativo') : '', dica: 'Ativo ou inativo' },
  ] : tipo === 'onibus' ? [
    { rotulo: 'Placa', valor: veiculo?.placa ?? '', dica: 'ABC-1234' },
    { rotulo: 'Modelo', valor: veiculo?.modelo ?? '', dica: 'Modelo do ônibus' },
    { rotulo: 'Capacidade', valor: veiculo ? String(veiculo.capacidade) : '', dica: 'Quantidade de lugares' },
  ] : tipo === 'rotas' ? [
    { rotulo: 'Cidade de origem', valor: rota?.cidadeOrigem ?? '', dica: 'Cidade de origem' },
    { rotulo: 'Cidade de destino', valor: rota?.cidadeDestino ?? '', dica: 'Cidade de destino' },
    { rotulo: 'Paradas', valor: rota?.paradas.join(', ') ?? '', dica: 'Separe as paradas por vírgula' },
  ] : [
    { rotulo: 'Rota', valor: rotaViagem ? `${rotaViagem.cidadeOrigem} → ${rotaViagem.cidadeDestino}` : '', dica: 'Origem e destino' },
    { rotulo: 'Ônibus', valor: onibusViagem ? `${onibusViagem.modelo} · ${onibusViagem.placa}` : '', dica: 'Modelo ou placa' },
    { rotulo: 'Data', valor: viagem ? formatarData(viagem.data) : '', dica: 'DD/MM/AAAA' },
    { rotulo: 'Horário de partida', valor: viagem?.horarioPartida ?? '', dica: 'HH:MM' },
    { rotulo: 'Chegada prevista', valor: viagem?.horarioChegadaPrevisto ?? '', dica: 'HH:MM' },
    { rotulo: 'Situação', valor: viagem?.status ?? '', dica: 'Normal, atrasada ou cancelada' },
    { rotulo: 'Motivo', valor: viagem?.motivo ?? '', dica: 'Se houver atraso ou cancelamento' },
  ];
  const [valores, setValores] = useState(camposIniciais.map(campo => campo.valor));
  if (!usuario || usuario.perfil !== 'administrador') return <Redirect href="/inicio" />;
  if (!tipoValido) return <Redirect href="/inicio" />;
  const cadastro: TipoFormulario = tipo;
  const encontrado = tipo === 'funcionarios' ? funcionario : tipo === 'onibus' ? veiculo : tipo === 'rotas' ? rota : viagem;
  const voltar = () => cadastro === 'viagens' ? router.navigate('/viagens') : router.navigate({ pathname: '/cadastros', params: { tipo: cadastro } });
  if (id && !encontrado) return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo}><Text style={estilos.texto}>Registro não encontrado.</Text><Botao titulo="Voltar" aoPressionar={voltar} /></ScrollView>;
  const nome = tipo === 'funcionarios' ? 'funcionário' : tipo === 'onibus' ? 'ônibus' : tipo === 'rotas' ? 'rota' : 'viagem';
  return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
    <Cabecalho titulo={`${id ? 'Editar' : 'Cadastrar'} ${nome}`} descricao="Preencha as informações do formulário abaixo."
      acao={<Botao titulo="Voltar à lista" secundario aoPressionar={voltar} />} />
    
    <Cartao>
      <Text style={estilos.subtitulo}>Dados do cadastro</Text>
      <Text style={estilos.detalhe}>Os campos podem ser preenchidos para demonstração; salvar estará disponível futuramente.</Text>
      <View style={estilos.linha}>{camposIniciais.map((campo, indice) => <Campo key={campo.rotulo} rotulo={campo.rotulo} placeholder={campo.dica} value={valores[indice]}
        onChangeText={texto => setValores(anteriores => anteriores.map((valor, posicao) => posicao === indice ? texto : valor))} />)}</View>
      <View style={estilos.linha}><Botao titulo="Salvar cadastro" desabilitado /><Botao titulo="Cancelar" secundario aoPressionar={voltar} /></View>
    </Cartao>
  </ScrollView>;
}
