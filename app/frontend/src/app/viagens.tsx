import { router } from 'expo-router';
import { useState } from 'react';
import { FlatList, Pressable, Text, View } from 'react-native';
import { Botao, Cabecalho, Campo, Cartao, cores, estilos, Etiqueta } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData, lugaresLivres } from '../modelos';

export default function Viagens() {
  const { usuario, viagens, passagens, onibus, rotas, excluirViagem } = useDigiBus();
  const [origem, setOrigem] = useState('');
  const [destino, setDestino] = useState('');
  const [data, setData] = useState('');
  const [confirmando, setConfirmando] = useState<number | null>(null);
  const [erro, setErro] = useState('');
  if (!usuario) return null;
  const lista = viagens.filter(viagem => {
    const rota = rotas.find(item => item.id === viagem.rotaId);
    return rota && rota.cidadeOrigem.toLocaleLowerCase().includes(origem.trim().toLocaleLowerCase())
      && rota.cidadeDestino.toLocaleLowerCase().includes(destino.trim().toLocaleLowerCase())
      && formatarData(viagem.data).includes(data.trim());
  });
  return <FlatList style={estilos.pagina} contentContainerStyle={estilos.conteudo} data={lista} keyExtractor={item => String(item.id)}
    ListHeaderComponent={<>
      <Cabecalho titulo={usuario.perfil === 'cliente' ? 'Viagens disponíveis' : 'Viagens'} descricao="Consulte os trajetos, horários e a disponibilidade das viagens."
        acao={usuario.perfil === 'administrador' ? <Botao titulo="+ Cadastrar viagem" aoPressionar={() => router.push({ pathname: '/formulario', params: { tipo: 'viagens' } })} /> : undefined} />
      {erro ? <View style={estilos.avisoCaixa}><Text style={estilos.aviso}>{erro}</Text></View> : null}
      <Cartao><Text style={estilos.subtitulo}>Buscar viagens</Text><View style={estilos.linha}>
        <Campo rotulo="Origem" value={origem} onChangeText={setOrigem} placeholder="Cidade de origem" />
        <Campo rotulo="Destino" value={destino} onChangeText={setDestino} placeholder="Cidade de destino" />
        <Campo rotulo="Data" value={data} onChangeText={setData} placeholder="DD/MM/AAAA" />
      </View></Cartao>
      <View style={estilos.cabecalho}><Text style={estilos.subtitulo}>Lista de viagens</Text><Text style={estilos.detalhe}>{lista.length} resultado(s)</Text></View>
    </>}
    ListEmptyComponent={<Cartao><Text style={estilos.detalhe}>Nenhuma viagem encontrada para os filtros informados.</Text></Cartao>}
    renderItem={({ item }) => {
      const rota = rotas.find(r => r.id === item.rotaId);
      const veiculo = onibus.find(o => o.id === item.onibusId);
      if (!rota || !veiculo) return null;
      const livres = lugaresLivres(item, veiculo, passagens);
      return <View style={{ backgroundColor: '#fff', borderWidth: 1, borderColor: cores.borda, borderRadius: 7, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`Viagem de ${rota.cidadeOrigem} para ${rota.cidadeDestino}, ${formatarData(item.data)}, partida às ${item.horarioPartida}, ${livres} lugares livres, status ${item.status}. Ver detalhes.`}
          onPress={() => router.push({ pathname: '/viagem', params: { id: String(item.id) } })}
          style={({ pressed }) => [estilos.linhaLista, { flexGrow: 1, flexBasis: 260, borderBottomWidth: 0, borderRadius: 7 }, pressed && estilos.pressionado]}>
          <View style={[estilos.colunaLista, { flexBasis: 200 }]}><Text style={estilos.destaque}>{rota.cidadeOrigem} → {rota.cidadeDestino}</Text><Text style={estilos.detalhe}>{veiculo.modelo} · {veiculo.placa}</Text></View>
          <View style={estilos.colunaLista}><Text style={estilos.texto}>{formatarData(item.data)}</Text><Text style={estilos.detalhe}>{item.horarioPartida} – {item.horarioChegadaPrevisto}</Text></View>
          <View style={estilos.colunaLista}><Text style={estilos.texto}>{livres} lugares livres</Text><Text style={estilos.detalhe}>{veiculo.capacidade - livres} de {veiculo.capacidade} ocupados</Text></View>
          <Etiqueta texto={item.status} />
          <Text style={estilos.destaque}>Ver detalhes →</Text>
        </Pressable>
        {usuario.perfil === 'administrador' && <View style={{ padding: 16, gap: 8 }}>
          <Botao titulo="Editar" secundario aoPressionar={() => router.push({ pathname: '/formulario', params: { tipo: 'viagens', id: String(item.id) } })} />
          {confirmando === item.id
            ? <>
              <Text style={estilos.aviso}>As passagens e notificações desta viagem também serão excluídas.</Text>
              <Botao titulo="Confirmar exclusão" aoPressionar={() => {
                const resultado = excluirViagem(item.id);
                setErro(resultado ?? '');
                if (!resultado) setConfirmando(null);
              }} />
              <Botao titulo="Cancelar" secundario aoPressionar={() => setConfirmando(null)} />
            </>
            : <Botao titulo="Excluir" secundario aoPressionar={() => { setErro(''); setConfirmando(item.id); }} />}
        </View>}
      </View>;
    }} />;
}
