import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { FlatList, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';

type TipoCadastro = 'funcionarios' | 'onibus' | 'rotas';

export default function Cadastros() {
  const { tipo } = useLocalSearchParams<{ tipo: string }>();
  const { usuario, usuarios, onibus, rotas, definirFuncionarioAtivo, excluirOnibus, excluirRota } = useDigiBus();
  const [buscas, setBuscas] = useState<Record<TipoCadastro, string>>({ funcionarios: '', onibus: '', rotas: '' });
  const [confirmando, setConfirmando] = useState<string | null>(null);
  const [erro, setErro] = useState('');
  if (!usuario || usuario.perfil !== 'administrador') return <Redirect href="/inicio" />;
  if (tipo !== 'funcionarios' && tipo !== 'onibus' && tipo !== 'rotas') return <Redirect href="/inicio" />;
  const tipoCadastro: TipoCadastro = tipo;
  const busca = buscas[tipoCadastro];
  const titulo = tipo === 'funcionarios' ? 'Funcionários' : tipo === 'onibus' ? 'Frota' : 'Rotas';
  const nome = tipo === 'funcionarios' ? 'funcionário' : tipo === 'onibus' ? 'ônibus' : 'rota';
  const itens = tipo === 'funcionarios'
    ? usuarios.filter(item => item.perfil !== 'cliente').map(item => ({ id: item.id, titulo: item.nome, detalhe: item.email, info: `${item.perfil} · ${item.telefone}`, status: item.ativo ? 'ativo' : 'inativo' }))
    : tipo === 'onibus'
      ? onibus.map(item => ({ id: item.id, titulo: item.modelo, detalhe: `Placa: ${item.placa}`, info: `${item.capacidade} lugares`, status: '' }))
      : rotas.map(item => ({ id: item.id, titulo: `${item.cidadeOrigem} → ${item.cidadeDestino}`, detalhe: `Paradas: ${item.paradas.join(', ') || 'Nenhuma'}`, info: '', status: '' }));
  const lista = itens.filter(item => `${item.titulo} ${item.detalhe} ${item.info}`.toLocaleLowerCase().includes(busca.trim().toLocaleLowerCase()));
  function excluir(id: number) {
    const resultado = tipoCadastro === 'onibus' ? excluirOnibus(id) : excluirRota(id);
    setErro(resultado ?? '');
    if (!resultado) setConfirmando(null);
  }
  return <FlatList key={tipo} style={estilos.pagina} contentContainerStyle={estilos.conteudo} data={lista} keyExtractor={item => String(item.id)}
    ListHeaderComponent={<>
      <Cabecalho titulo={titulo} descricao={`Consulte e gerencie ${titulo.toLowerCase()}. Os dados ficam somente na memória durante esta sessão.`}
        acao={<Botao titulo={`+ Cadastrar ${nome}`} aoPressionar={() => router.push({ pathname: '/formulario', params: { tipo: tipoCadastro } })} />} />
      {erro ? <View style={estilos.avisoCaixa}><Text style={estilos.aviso}>{erro}</Text></View> : null}
      <Cartao><Campo rotulo={`Buscar em ${titulo.toLowerCase()}`} value={busca}
        onChangeText={texto => setBuscas(anteriores => ({ ...anteriores, [tipoCadastro]: texto }))} placeholder="Digite para filtrar os registros" /></Cartao>
      <View style={estilos.cabecalho}><Text style={estilos.subtitulo}>Registros</Text><Text style={estilos.detalhe}>{lista.length} resultado(s)</Text></View>
    </>}
    ListEmptyComponent={<Cartao><Text style={estilos.detalhe}>Nenhum registro encontrado.</Text></Cartao>}
    renderItem={({ item }) => <View style={[estilos.linhaLista, { backgroundColor: '#fff', borderWidth: 1, borderRadius: 7 }]}>
      <View style={[estilos.colunaLista, { flexBasis: 240 }]}><Text style={estilos.destaque}>{item.titulo}</Text><Text style={estilos.detalhe}>{item.detalhe}</Text></View>
      <View style={estilos.colunaLista}><Text style={estilos.texto}>{item.info}</Text></View>
      {item.status ? <Etiqueta texto={item.status} /> : null}
      <View style={estilos.linha}>
        <Botao titulo="Editar" secundario aoPressionar={() => router.push({ pathname: '/formulario', params: { tipo: tipoCadastro, id: String(item.id) } })} />
        {tipo === 'funcionarios'
          ? <Botao titulo={item.status === 'ativo' ? 'Desativar' : 'Ativar'} secundario aoPressionar={() => {
            setErro(definirFuncionarioAtivo(item.id) ?? '');
          }} />
          : confirmando === `${tipoCadastro}:${item.id}`
            ? <>
              <Botao titulo="Confirmar exclusão" aoPressionar={() => excluir(item.id)} />
              <Botao titulo="Cancelar" secundario aoPressionar={() => setConfirmando(null)} />
            </>
            : <Botao titulo="Excluir" secundario aoPressionar={() => { setErro(''); setConfirmando(`${tipoCadastro}:${item.id}`); }} />}
      </View>
    </View>} />;
}
