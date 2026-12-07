import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, cores, estilos } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, mascararDataDigitada, mascararHoraDigitada, StatusViagem } from '../modelos';

type TipoFormulario = 'funcionarios' | 'onibus' | 'rotas' | 'viagens';
type CampoFormulario = { rotulo: string; valor: string; dica: string; teclado?: 'numeric' | 'phone-pad' };
type OpcaoSeletor = { valor: string; rotulo: string };

function Seletor({ rotulo, valor, opcoes, aoSelecionar }: {
  rotulo: string;
  valor: string;
  opcoes: OpcaoSeletor[];
  aoSelecionar: (valor: string) => void;
}) {
  const [aberto, setAberto] = useState(false);
  const selecionado = opcoes.find(opcao => opcao.valor === valor);
  return <View style={estilos.grupo}>
    <Text style={estilos.rotulo}>{rotulo}</Text>
    <Pressable accessibilityRole="button" accessibilityState={{ expanded: aberto }}
      onPress={() => setAberto(estado => !estado)}
      style={({ pressed }) => [estilos.campo, { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }, pressed && estilos.pressionado]}>
      <Text style={{ color: selecionado ? cores.texto : '#8794a3' }}>{selecionado?.rotulo ?? `Selecione ${rotulo.toLowerCase()}`}</Text>
      <Text style={{ color: cores.cinza }}>{aberto ? '▴' : '▾'}</Text>
    </Pressable>
    {aberto && <View style={{ borderWidth: 1, borderColor: cores.borda, borderRadius: 6, backgroundColor: '#fff' }}>
      {opcoes.length === 0
        ? <Text style={[estilos.detalhe, { padding: 12 }]}>Nenhuma opção cadastrada.</Text>
        : opcoes.map(opcao => <Pressable key={opcao.valor} accessibilityRole="button"
          onPress={() => { aoSelecionar(opcao.valor); setAberto(false); }}
          style={({ pressed }) => [estilos.linhaLista, { padding: 12 }, pressed && estilos.pressionado]}>
          <Text style={estilos.texto}>{opcao.rotulo}</Text>
        </Pressable>)}
    </View>}
  </View>;
}

function ehStatusViagem(status: string): status is StatusViagem {
  return status === 'normal' || status === 'atrasada' || status === 'cancelada';
}

function dataIso(data: string) {
  const partes = data.trim().split('/');
  if (partes.length !== 3 || !/^\d{2}\/\d{2}\/\d{4}$/.test(data.trim())) return null;
  const [dia, mes, ano] = partes.map(Number);
  const bissexto = ano % 4 === 0 && (ano % 100 !== 0 || ano % 400 === 0);
  const diasNoMes = [31, bissexto ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
  if (mes < 1 || mes > 12 || dia < 1 || dia > diasNoMes[mes - 1]) return null;
  return `${String(ano).padStart(4, '0')}-${String(mes).padStart(2, '0')}-${String(dia).padStart(2, '0')}`;
}

export default function Formulario() {
  const { tipo, id } = useLocalSearchParams<{ tipo: string; id?: string }>();
  const { usuario, usuarios, onibus, rotas, viagens, salvarFuncionario, salvarOnibus, salvarRota, salvarViagem } = useDigiBus();
  const tipoValido = tipo === 'funcionarios' || tipo === 'onibus' || tipo === 'rotas' || tipo === 'viagens';
  const funcionario = usuarios.find(item => String(item.id) === id && item.perfil !== 'cliente');
  const veiculo = onibus.find(item => String(item.id) === id);
  const rota = rotas.find(item => String(item.id) === id);
  const viagem = viagens.find(item => String(item.id) === id);
  const camposIniciais: CampoFormulario[] = tipo === 'funcionarios' ? [
    { rotulo: 'Nome completo', valor: funcionario?.nome ?? '', dica: 'Nome do funcionário' },
    { rotulo: 'E-mail', valor: funcionario?.email ?? '', dica: 'email@exemplo.com' },
    { rotulo: 'Telefone', valor: funcionario?.telefone ?? '', dica: '(84) 99999-9999', teclado: 'phone-pad' },
    { rotulo: 'Perfil', valor: funcionario?.perfil ?? '', dica: 'administrador ou atendente' },
    { rotulo: 'Situação', valor: funcionario ? (funcionario.ativo ? 'Ativo' : 'Inativo') : '', dica: 'Ativo ou inativo' },
  ] : tipo === 'onibus' ? [
    { rotulo: 'Placa', valor: veiculo?.placa ?? '', dica: 'ABC-1234' },
    { rotulo: 'Modelo', valor: veiculo?.modelo ?? '', dica: 'Modelo do ônibus' },
    { rotulo: 'Capacidade', valor: veiculo ? String(veiculo.capacidade) : '', dica: 'Quantidade de lugares', teclado: 'numeric' },
  ] : tipo === 'rotas' ? [
    { rotulo: 'Cidade de origem', valor: rota?.cidadeOrigem ?? '', dica: 'Cidade de origem' },
    { rotulo: 'Cidade de destino', valor: rota?.cidadeDestino ?? '', dica: 'Cidade de destino' },
    { rotulo: 'Paradas', valor: rota?.paradas.join(', ') ?? '', dica: 'Separe as paradas por vírgula' },
  ] : [
    { rotulo: 'Rota', valor: viagem ? String(viagem.rotaId) : '', dica: 'Selecione uma rota' },
    { rotulo: 'Ônibus', valor: viagem ? String(viagem.onibusId) : '', dica: 'Selecione um ônibus' },
    { rotulo: 'Data', valor: viagem ? formatarData(viagem.data) : '', dica: 'DD/MM/AAAA, digite apenas os números', teclado: 'numeric' },
    { rotulo: 'Horário de partida', valor: viagem?.horarioPartida ?? '', dica: 'HH:MM, digite apenas os números', teclado: 'numeric' },
    { rotulo: 'Chegada prevista', valor: viagem?.horarioChegadaPrevisto ?? '', dica: 'HH:MM, digite apenas os números', teclado: 'numeric' },
    { rotulo: 'Situação', valor: viagem?.status ?? '', dica: 'normal, atrasada ou cancelada' },
    { rotulo: 'Motivo', valor: viagem?.motivo ?? '', dica: 'Obrigatório se atrasada ou cancelada' },
  ];
  const [valores, setValores] = useState(camposIniciais.map(campo => campo.valor));
  const [erro, setErro] = useState('');
  function atualizarValor(indice: number, texto: string) {
    const valor = tipo === 'viagens' && indice === 2 ? mascararDataDigitada(texto)
      : tipo === 'viagens' && (indice === 3 || indice === 4) ? mascararHoraDigitada(texto)
        : texto;
    setValores(anteriores => anteriores.map((item, posicao) => posicao === indice ? valor : item));
  }
  if (!usuario || usuario.perfil !== 'administrador') return <Redirect href="/inicio" />;
  if (!tipoValido) return <Redirect href="/inicio" />;
  const cadastro: TipoFormulario = tipo;
  const encontrado = tipo === 'funcionarios' ? funcionario : tipo === 'onibus' ? veiculo : tipo === 'rotas' ? rota : viagem;
  const voltar = () => cadastro === 'viagens' ? router.navigate('/viagens') : router.navigate({ pathname: '/cadastros', params: { tipo: cadastro } });
  if (id && !encontrado) return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo}><Text style={estilos.texto}>Registro não encontrado.</Text><Botao titulo="Voltar" aoPressionar={voltar} /></ScrollView>;
  const nome = tipo === 'funcionarios' ? 'funcionário' : tipo === 'onibus' ? 'ônibus' : tipo === 'rotas' ? 'rota' : 'viagem';

  function salvar() {
    let resultado: string | null;
    if (tipo === 'funcionarios') {
      const perfil = valores[3]?.trim().toLowerCase();
      const situacao = valores[4]?.trim().toLowerCase();
      if (perfil !== 'administrador' && perfil !== 'atendente') return setErro('O perfil deve ser administrador ou atendente.');
      if (situacao !== 'ativo' && situacao !== 'inativo') return setErro('A situação deve ser Ativo ou Inativo.');
      resultado = salvarFuncionario(id ? Number(id) : undefined, valores[0], valores[1], valores[2], perfil, situacao === 'ativo');
    } else if (tipo === 'onibus') {
      const capacidade = Number(valores[2]);
      if (!Number.isInteger(capacidade) || capacidade < 1) return setErro('A capacidade deve ser um número inteiro maior que zero.');
      resultado = salvarOnibus(id ? Number(id) : undefined, valores[0], valores[1], capacidade);
    } else if (tipo === 'rotas') {
      resultado = salvarRota(id ? Number(id) : undefined, valores[0], valores[1], valores[2].split(','));
    } else {
      const rotaSelecionada = rotas.find(item => item.id === Number(valores[0]));
      const onibusSelecionado = onibus.find(item => item.id === Number(valores[1]));
      const data = dataIso(valores[2] ?? '');
      const statusTexto = valores[5]?.trim().toLowerCase() ?? '';
      if (!rotaSelecionada || !onibusSelecionado) return setErro('Selecione uma rota e um ônibus cadastrados.');
      if (!data) return setErro('Informe uma data válida no formato DD/MM/AAAA.');
      if (!ehStatusViagem(statusTexto)) return setErro('A situação deve ser normal, atrasada ou cancelada.');
      resultado = salvarViagem(id ? Number(id) : undefined, rotaSelecionada.id, onibusSelecionado.id, data, valores[3], valores[4], statusTexto, valores[6]);
    }
    if (resultado) {
      setErro(resultado);
      return;
    }
    voltar();
  }

  return <ScrollView style={estilos.pagina} contentContainerStyle={estilos.conteudo} keyboardShouldPersistTaps="handled">
    <Cabecalho titulo={`${id ? 'Editar' : 'Cadastrar'} ${nome}`} descricao="Preencha os dados. As alterações ficam na memória e serão perdidas ao reiniciar o app."
      acao={<Botao titulo="Voltar à lista" secundario aoPressionar={voltar} />} />
    <Cartao>
      <Text style={estilos.subtitulo}>Dados do cadastro</Text>
      {erro ? <Text style={estilos.aviso}>{erro}</Text> : null}
      <View style={estilos.linha}>{camposIniciais.map((campo, indice) => tipo === 'viagens' && indice === 0
        ? <Seletor key={campo.rotulo} rotulo={campo.rotulo} valor={valores[indice]} opcoes={rotas.map(item => ({
          valor: String(item.id), rotulo: `${item.cidadeOrigem} → ${item.cidadeDestino}`,
        }))} aoSelecionar={valor => atualizarValor(indice, valor)} />
        : tipo === 'viagens' && indice === 1
          ? <Seletor key={campo.rotulo} rotulo={campo.rotulo} valor={valores[indice]} opcoes={onibus.map(item => ({
            valor: String(item.id), rotulo: `${item.modelo} · ${item.placa}`,
          }))} aoSelecionar={valor => atualizarValor(indice, valor)} />
          : <Campo key={campo.rotulo} rotulo={campo.rotulo} placeholder={campo.dica} value={valores[indice]}
            keyboardType={campo.teclado}
            onChangeText={texto => atualizarValor(indice, texto)} />)}</View>
      <View style={estilos.linha}><Botao titulo="Salvar cadastro" aoPressionar={salvar} /><Botao titulo="Cancelar" secundario aoPressionar={voltar} /></View>
    </Cartao>
  </ScrollView>;
}
