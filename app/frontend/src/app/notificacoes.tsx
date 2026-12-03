import { Redirect } from 'expo-router';
import { FlatList, Text } from 'react-native';
import { Cabecalho, Cartao, estilos } from '../componentes';
import { useDigiBus } from '../contexto';
import { formatarData } from '../modelos';

export default function Notificacoes() {
  const { usuario, notificacoes } = useDigiBus();
  if (!usuario || usuario.perfil !== 'cliente') return <Redirect href="/inicio" />;
  return <FlatList style={estilos.pagina} contentContainerStyle={estilos.conteudo}
    data={notificacoes.filter(item => item.clienteId === usuario.id).slice().reverse()} keyExtractor={item => String(item.id)}
    ListHeaderComponent={<Cabecalho titulo="Notificações" descricao="Acompanhe os avisos sobre suas viagens." />}
    ListEmptyComponent={<Cartao><Text style={estilos.subtitulo}>Nenhuma notificação por enquanto</Text><Text style={estilos.detalhe}>Os avisos de suas viagens aparecerão aqui.</Text></Cartao>}
    renderItem={({ item }) => <Cartao><Text style={estilos.destaque}>{item.lida ? 'Lida' : 'Nova notificação'} · {formatarData(item.dataEnvio)}</Text><Text style={estilos.texto}>{item.mensagem}</Text></Cartao>} />;
}
