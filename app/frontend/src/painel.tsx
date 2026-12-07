import { router, useGlobalSearchParams, usePathname } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { cores } from './componentes';
import { useDigiBus } from './contexto';
import { Perfil } from './modelos';

const nomesPerfil: Record<Perfil, string> = { cliente: 'Cliente', atendente: 'Atendente', administrador: 'Administrador' };

export function Painel({ children }: { children: React.ReactNode }) {
  const { width } = useWindowDimensions();
  const pequeno = width < 800;
  const caminho = usePathname();
  const { tipo } = useGlobalSearchParams<{ tipo?: string }>();
  const { usuario, usuarios, entrar } = useDigiBus();
  const [menuAberto, setMenuAberto] = useState(false);
  const [perfisAbertos, setPerfisAbertos] = useState(false);
  if (!usuario) return <>{children}</>;

  const itens = [
    { titulo: 'Visão geral', icone: '▦', destino: '/inicio', ativo: caminho === '/inicio' },
    { titulo: usuario.perfil === 'cliente' ? 'Viagens disponíveis' : 'Viagens', icone: '▤', destino: '/viagens', ativo: caminho === '/viagens' || caminho === '/viagem' || (caminho === '/formulario' && tipo === 'viagens') },
    ...(usuario.perfil !== 'administrador' ? [{ titulo: usuario.perfil === 'cliente' ? 'Minhas passagens' : 'Passagens', icone: '▱', destino: '/passagens', ativo: caminho === '/passagens' }] : []),
    ...(usuario.perfil === 'cliente' ? [{ titulo: 'Notificações', icone: '◉', destino: '/notificacoes', ativo: caminho === '/notificacoes' }] : []),
    ...(usuario.perfil === 'administrador' ? [
      { titulo: 'Funcionários', icone: '♙', destino: '/cadastros?tipo=funcionarios', ativo: (caminho === '/cadastros' || caminho === '/formulario') && tipo === 'funcionarios' },
      { titulo: 'Frota', icone: '▣', destino: '/cadastros?tipo=onibus', ativo: (caminho === '/cadastros' || caminho === '/formulario') && tipo === 'onibus' },
      { titulo: 'Rotas', icone: '◇', destino: '/cadastros?tipo=rotas', ativo: (caminho === '/cadastros' || caminho === '/formulario') && tipo === 'rotas' },
    ] : []),
  ];

  const menu = <View style={[layout.menu, pequeno && layout.menuLarguraMovel]}>
    <View style={layout.marca}><View style={layout.logo}><Text style={layout.logoTexto}>D</Text></View>
      <View><Text style={layout.marcaNome}>DigiBus</Text><Text style={layout.marcaDetalhe}>GESTÃO DE VIAGENS</Text></View>
    </View>
    <Text style={layout.menuLegenda}>MENU PRINCIPAL</Text>
    {itens.map(item => <Pressable key={item.destino} accessibilityRole="button" accessibilityState={{ selected: item.ativo }}
      onPress={() => {
        if (item.destino === '/cadastros?tipo=funcionarios') router.navigate({ pathname: '/cadastros', params: { tipo: 'funcionarios' } });
        else if (item.destino === '/cadastros?tipo=onibus') router.navigate({ pathname: '/cadastros', params: { tipo: 'onibus' } });
        else if (item.destino === '/cadastros?tipo=rotas') router.navigate({ pathname: '/cadastros', params: { tipo: 'rotas' } });
        else if (item.destino === '/inicio') router.navigate('/inicio');
        else if (item.destino === '/viagens') router.navigate('/viagens');
        else if (item.destino === '/passagens') router.navigate('/passagens');
        else if (item.destino === '/notificacoes') router.navigate('/notificacoes');
        setMenuAberto(false);
      }} style={[layout.itemMenu, item.ativo && layout.itemAtivo]}>
      <Text style={[layout.iconeMenu, item.ativo && layout.itemTextoAtivo]}>{item.icone}</Text>
      <Text style={[layout.itemTexto, item.ativo && layout.itemTextoAtivo]}>{item.titulo}</Text>
    </Pressable>)}
    <View style={layout.menuRodape}><Text style={layout.menuRodapeTexto}>DigiBus · Protótipo</Text><Text style={layout.menuRodapeTexto}>Dados de demonstração</Text></View>
  </View>;

  return <SafeAreaView style={layout.area} edges={['top', 'left', 'right', 'bottom']}>
    <View style={layout.estrutura}>
      {!pequeno && menu}
      <View style={layout.principal}>
        <View style={layout.topo}>
          <View style={layout.topoEsquerda}>
            {pequeno && <Pressable accessibilityRole="button" accessibilityLabel={menuAberto ? 'Fechar menu' : 'Abrir menu'} onPress={() => { setMenuAberto(!menuAberto); setPerfisAbertos(false); }} style={layout.iconeBotao}><Text style={layout.menuHamburguer}>☰</Text></Pressable>}
            <View><Text style={layout.topoTitulo}>Painel DigiBus</Text><Text style={layout.topoDetalhe}>Sistema de gestão de viagens</Text></View>
          </View>
          <Pressable accessibilityRole="button" accessibilityLabel="Trocar perfil" accessibilityState={{ expanded: perfisAbertos }}
            onPress={() => { setPerfisAbertos(!perfisAbertos); setMenuAberto(false); }} style={layout.perfilBotao}>
            <View style={layout.avatar}><Text style={layout.avatarTexto}>{usuario.nome.charAt(0)}</Text></View>
            {!pequeno && <View><Text style={layout.perfilNome}>{usuario.nome}</Text><Text style={layout.topoDetalhe}>{nomesPerfil[usuario.perfil]} ▾</Text></View>}
          </Pressable>
        </View>
        {perfisAbertos && <View style={layout.perfis}>
          <Text style={layout.perfisTitulo}>Alternar perfil</Text>
          <Text style={layout.perfisDetalhe}>Acesso demonstrativo, sem autenticação.</Text>
          {usuarios.filter(item => item.ativo).map(item => <Pressable key={item.id} accessibilityRole="button" onPress={() => {
            entrar(item); setPerfisAbertos(false); router.replace('/inicio');
          }} style={layout.perfilOpcao}>
            <Text style={layout.perfilNome}>{item.nome}{item.id === usuario.id ? '  ✓' : ''}</Text>
            <Text style={layout.topoDetalhe}>{nomesPerfil[item.perfil]}</Text>
          </Pressable>)}
        </View>}
        {pequeno && menuAberto && <ScrollView style={layout.menuMovel}>{menu}</ScrollView>}
        <View style={{ flex: 1, display: pequeno && menuAberto ? 'none' : 'flex' }}>{children}</View>
      </View>
    </View>
  </SafeAreaView>;
}

const layout = StyleSheet.create({
  area: { flex: 1, backgroundColor: cores.barra },
  estrutura: { flex: 1, flexDirection: 'row' },
  principal: { flex: 1, backgroundColor: cores.fundo },
  menu: { width: 235, flexShrink: 0, backgroundColor: cores.barra, paddingHorizontal: 14, paddingVertical: 22 },
  menuLarguraMovel: { width: '100%', minHeight: 450 },
  menuMovel: { backgroundColor: cores.barra, flex: 1 },
  marca: { flexDirection: 'row', alignItems: 'center', gap: 11, paddingHorizontal: 4, paddingBottom: 26, borderBottomColor: '#31506a', borderBottomWidth: 1 },
  logo: { width: 38, height: 38, borderRadius: 10, backgroundColor: '#337bd2', alignItems: 'center', justifyContent: 'center' },
  logoTexto: { color: 'white', fontWeight: '800', fontSize: 23 },
  marcaNome: { color: '#fff', fontWeight: '700', fontSize: 20 },
  marcaDetalhe: { color: '#9ab4c8', fontWeight: '700', fontSize: 9, letterSpacing: 1 },
  menuLegenda: { color: '#87a1b7', fontSize: 10, fontWeight: '700', letterSpacing: 1, marginTop: 26, marginBottom: 10, marginLeft: 10 },
  itemMenu: { minHeight: 46, paddingHorizontal: 12, flexDirection: 'row', alignItems: 'center', gap: 12, borderRadius: 7, marginBottom: 3 },
  itemAtivo: { backgroundColor: '#285579' },
  iconeMenu: { color: '#afc3d2', fontSize: 19, width: 22, textAlign: 'center' },
  itemTexto: { color: '#c0d0dd', fontSize: 14, fontWeight: '500' },
  itemTextoAtivo: { color: '#fff', fontWeight: '700' },
  menuRodape: { marginTop: 'auto', padding: 12, borderTopColor: '#31506a', borderTopWidth: 1 },
  menuRodapeTexto: { color: '#9ab4c8', fontSize: 12, lineHeight: 20 },
  topo: { backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: cores.borda, minHeight: 70, paddingHorizontal: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', zIndex: 3 },
  topoEsquerda: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  topoTitulo: { fontSize: 15, color: cores.azulEscuro, fontWeight: '700' },
  topoDetalhe: { fontSize: 12, color: cores.cinza, marginTop: 3 },
  iconeBotao: { minWidth: 40, minHeight: 44, justifyContent: 'center' },
  menuHamburguer: { color: cores.azulEscuro, fontSize: 23 },
  perfilBotao: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 48 },
  avatar: { width: 36, height: 36, borderRadius: 18, backgroundColor: '#e3edf8', alignItems: 'center', justifyContent: 'center' },
  avatarTexto: { color: cores.azul, fontSize: 16, fontWeight: '700' },
  perfilNome: { fontSize: 13, color: cores.texto, fontWeight: '700' },
  perfis: { position: 'absolute', right: 12, top: 62, zIndex: 10, width: 250, backgroundColor: '#fff', borderWidth: 1, borderColor: cores.borda, borderRadius: 8, padding: 12, elevation: 8, shadowColor: '#152c41', shadowOpacity: 0.15, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  perfisTitulo: { color: cores.azulEscuro, fontSize: 15, fontWeight: '700' },
  perfisDetalhe: { color: cores.cinza, fontSize: 12, marginTop: 5, marginBottom: 8 },
  perfilOpcao: { paddingVertical: 10, borderTopWidth: 1, borderTopColor: cores.borda },
});
