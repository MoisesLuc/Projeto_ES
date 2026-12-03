import React, { createContext, useContext, useState } from 'react';
import { notificacoesIniciais, onibus, passagensIniciais, rotas, usuariosIniciais, viagensIniciais } from './dados';
import { Notificacao, Passagem, StatusViagem, Usuario, Viagem, proximaPoltrona } from './modelos';

interface ContextoDigiBus {
  usuario: Usuario | null;
  usuarios: Usuario[];
  viagens: Viagem[];
  passagens: Passagem[];
  notificacoes: Notificacao[];
  entrar: (usuario: Usuario) => void;
  sair: () => void;
  comprar: (viagemId: number, nome: string, telefone: string) => string | null;
  cancelarPassagem: (id: number) => void;
  atualizarViagem: (id: number, status: StatusViagem, motivo: string, horario: string) => string | null;
  marcarLida: (id: number) => void;
}

const Contexto = createContext<ContextoDigiBus | null>(null);

export function ProvedorDigiBus({ children }: { children: React.ReactNode }) {
  const [usuario, setUsuario] = useState<Usuario | null>(usuariosIniciais[0]);
  const [viagens, setViagens] = useState(viagensIniciais);
  const [passagens, setPassagens] = useState(passagensIniciais);
  const [notificacoes, setNotificacoes] = useState(notificacoesIniciais);

  function comprar(viagemId: number, nome: string, telefone: string) {
    if (!usuario || (usuario.perfil !== 'cliente' && usuario.perfil !== 'atendente')) return 'Perfil não autorizado.';
    const viagem = viagens.find(item => item.id === viagemId);
    const veiculo = onibus.find(item => item.id === viagem?.onibusId);
    if (!viagem || !veiculo) return 'Viagem não encontrada.';
    if (viagem.status === 'cancelada') return 'Esta viagem foi cancelada.';
    if (!nome.trim() || !telefone.trim()) return 'Informe o nome e o telefone do passageiro.';
    const poltrona = proximaPoltrona(viagem, veiculo, passagens);
    if (!poltrona) return 'Não há lugares disponíveis.';
    const passagem = new Passagem(
      Math.max(0, ...passagens.map(item => item.id)) + 1, viagemId, nome.trim(), telefone.trim(),
      poltrona, 'ativa', new Date().toISOString().slice(0, 10),
      usuario.perfil === 'cliente' ? usuario.id : undefined,
      usuario.perfil === 'atendente' ? usuario.id : undefined
    );
    setPassagens(anteriores => [...anteriores, passagem]);
    return null;
  }

  function cancelarPassagem(id: number) {
    setPassagens(anteriores => anteriores.map(passagem =>
      passagem.id === id && usuario && (usuario.perfil === 'atendente' || passagem.clienteId === usuario.id)
        ? { ...passagem, status: 'cancelada' } : passagem
    ));
  }

  function atualizarViagem(id: number, status: StatusViagem, motivo: string, horario: string) {
    if (usuario?.perfil !== 'atendente') return 'Perfil não autorizado.';
    const viagem = viagens.find(item => item.id === id);
    if (!viagem) return 'Viagem não encontrada.';
    if (status === 'normal') return 'Selecione atraso ou cancelamento.';
    if (!motivo.trim()) return 'Informe o motivo.';
    if (status === 'atrasada' && !/^([01]\d|2[0-3]):[0-5]\d$/.test(horario)) return 'Informe o novo horário de chegada no formato HH:MM.';
    setViagens(anteriores => anteriores.map(item => item.id === id
      ? { ...item, status, motivo: motivo.trim(), horarioChegadaPrevisto: status === 'atrasada' ? horario : item.horarioChegadaPrevisto }
      : item));
    const rota = rotas.find(item => item.id === viagem.rotaId);
    const clientes = [...new Set(passagens.filter(p => p.viagemId === id && p.status === 'ativa' && p.clienteId !== undefined).map(p => p.clienteId!))];
    setNotificacoes(anteriores => {
      const proximoId = Math.max(0, ...anteriores.map(item => item.id)) + 1;
      return [...anteriores, ...clientes.map((clienteId, indice) => new Notificacao(
        proximoId + indice, clienteId, id,
        `Viagem ${rota?.cidadeOrigem} → ${rota?.cidadeDestino} ${status}. ${motivo.trim()}${status === 'atrasada' ? ` Nova chegada prevista: ${horario}.` : ''}`,
        new Date().toISOString().slice(0, 10), false
      ))];
    });
    return null;
  }

  return (
    <Contexto.Provider value={{
      usuario, usuarios: usuariosIniciais, viagens, passagens, notificacoes,
      entrar: setUsuario, sair: () => setUsuario(null), comprar, cancelarPassagem, atualizarViagem,
      marcarLida: id => setNotificacoes(anteriores => anteriores.map(item => item.id === id ? { ...item, lida: true } : item)),
    }}>
      {children}
    </Contexto.Provider>
  );
}

export function useDigiBus() {
  const contexto = useContext(Contexto);
  if (!contexto) throw new Error('O contexto DigiBus não foi encontrado.');
  return contexto;
}
