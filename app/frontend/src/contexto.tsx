import React, { createContext, useContext, useState } from 'react';
import { notificacoesIniciais, onibus as onibusIniciais, passagensIniciais, rotas as rotasIniciais, usuariosIniciais, viagensIniciais } from './dados';
import { Administrador, Atendente, Notificacao, Onibus, Passagem, Rota, StatusViagem, Usuario, Viagem, proximaPoltrona } from './modelos';

interface ContextoDigiBus {
  usuario: Usuario | null;
  usuarios: Usuario[];
  onibus: Onibus[];
  rotas: Rota[];
  viagens: Viagem[];
  passagens: Passagem[];
  notificacoes: Notificacao[];
  entrar: (usuario: Usuario) => void;
  sair: () => void;
  salvarFuncionario: (id: number | undefined, nome: string, email: string, telefone: string, perfil: 'administrador' | 'atendente', ativo: boolean) => string | null;
  definirFuncionarioAtivo: (id: number) => string | null;
  salvarOnibus: (id: number | undefined, placa: string, modelo: string, capacidade: number) => string | null;
  excluirOnibus: (id: number) => string | null;
  salvarRota: (id: number | undefined, cidadeOrigem: string, cidadeDestino: string, paradas: string[]) => string | null;
  excluirRota: (id: number) => string | null;
  salvarViagem: (id: number | undefined, rotaId: number, onibusId: number, data: string, horarioPartida: string, horarioChegadaPrevisto: string, status: StatusViagem, motivo: string) => string | null;
  excluirViagem: (id: number) => string | null;
  comprar: (viagemId: number, nome: string, telefone: string) => string | null;
  cancelarPassagem: (id: number) => void;
  atualizarViagem: (id: number, status: StatusViagem, motivo: string, horario: string) => string | null;
  marcarLida: (id: number) => void;
}

const Contexto = createContext<ContextoDigiBus | null>(null);

export function ProvedorDigiBus({ children }: { children: React.ReactNode }) {
  const usuarioInicial = usuariosIniciais.find(item => item.perfil === 'administrador') ?? usuariosIniciais[0] ?? null;
  const [usuario, setUsuario] = useState<Usuario | null>(usuarioInicial);
  const [usuarios, setUsuarios] = useState<Usuario[]>(usuariosIniciais);
  const [onibus, setOnibus] = useState<Onibus[]>(onibusIniciais);
  const [rotas, setRotas] = useState<Rota[]>(rotasIniciais);
  const [viagens, setViagens] = useState(viagensIniciais);
  const [passagens, setPassagens] = useState(passagensIniciais);
  const [notificacoes, setNotificacoes] = useState(notificacoesIniciais);

  function salvarFuncionario(id: number | undefined, nome: string, email: string, telefone: string, perfil: 'administrador' | 'atendente', ativo: boolean) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    const nomeLimpo = nome.trim();
    const emailLimpo = email.trim();
    const telefoneLimpo = telefone.trim();
    if (!nomeLimpo || !emailLimpo || !telefoneLimpo) return 'Preencha nome, e-mail e telefone.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo)) return 'Informe um e-mail válido.';
    if (usuarios.some(item => item.email.toLowerCase() === emailLimpo.toLowerCase() && item.id !== id)) return 'Já existe um funcionário com este e-mail.';
    if (id !== undefined && !usuarios.some(item => item.id === id && item.perfil !== 'cliente')) return 'Funcionário não encontrado.';
    if (id === undefined) {
      const proximoId = Math.max(0, ...usuarios.map(item => item.id)) + 1;
      const novoUsuario = perfil === 'administrador'
        ? new Administrador(proximoId, nomeLimpo, emailLimpo, telefoneLimpo, ativo)
        : new Atendente(proximoId, nomeLimpo, emailLimpo, telefoneLimpo, ativo);
      setUsuarios(anteriores => [...anteriores, novoUsuario]);
    } else {
      setUsuarios(anteriores => anteriores.map(item => {
        if (item.id !== id) return item;
        const Classe = perfil === 'administrador' ? Administrador : Atendente;
        return new Classe(id, nomeLimpo, emailLimpo, telefoneLimpo, ativo);
      }));
    }
    return null;
  }

  function definirFuncionarioAtivo(id: number) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    const funcionario = usuarios.find(item => item.id === id && item.perfil !== 'cliente');
    if (!funcionario) return 'Funcionário não encontrado.';
    setUsuarios(anteriores => anteriores.map(item => item.id === id ? { ...item, ativo: !item.ativo } : item));
    return null;
  }

  function salvarOnibus(id: number | undefined, placa: string, modelo: string, capacidade: number) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    const placaLimpa = placa.trim().toUpperCase();
    const modeloLimpo = modelo.trim();
    if (!placaLimpa || !modeloLimpo || !Number.isInteger(capacidade) || capacidade < 1) return 'Informe placa, modelo e uma capacidade válida.';
    if (onibus.some(item => item.placa.toLowerCase() === placaLimpa.toLowerCase() && item.id !== id)) return 'Já existe um ônibus com esta placa.';
    if (id === undefined) {
      setOnibus(anteriores => [...anteriores, new Onibus(Math.max(0, ...anteriores.map(item => item.id)) + 1, placaLimpa, modeloLimpo, capacidade)]);
    } else {
      if (!onibus.some(item => item.id === id)) return 'Ônibus não encontrado.';
      setOnibus(anteriores => anteriores.map(item => item.id === id ? new Onibus(id, placaLimpa, modeloLimpo, capacidade) : item));
    }
    return null;
  }

  function excluirOnibus(id: number) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    if (viagens.some(item => item.onibusId === id)) return 'Não é possível excluir um ônibus vinculado a viagens.';
    if (!onibus.some(item => item.id === id)) return 'Ônibus não encontrado.';
    setOnibus(anteriores => anteriores.filter(item => item.id !== id));
    return null;
  }

  function salvarRota(id: number | undefined, cidadeOrigem: string, cidadeDestino: string, paradas: string[]) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    const origemLimpa = cidadeOrigem.trim();
    const destinoLimpo = cidadeDestino.trim();
    const paradasLimpas = paradas.map(item => item.trim()).filter(Boolean);
    if (!origemLimpa || !destinoLimpo || origemLimpa.toLocaleLowerCase() === destinoLimpo.toLocaleLowerCase()) return 'Informe cidades de origem e destino diferentes.';
    if (id === undefined) {
      setRotas(anteriores => [...anteriores, new Rota(Math.max(0, ...anteriores.map(item => item.id)) + 1, origemLimpa, destinoLimpo, paradasLimpas)]);
    } else {
      if (!rotas.some(item => item.id === id)) return 'Rota não encontrada.';
      setRotas(anteriores => anteriores.map(item => item.id === id ? new Rota(id, origemLimpa, destinoLimpo, paradasLimpas) : item));
    }
    return null;
  }

  function excluirRota(id: number) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    if (viagens.some(item => item.rotaId === id)) return 'Não é possível excluir uma rota vinculada a viagens.';
    if (!rotas.some(item => item.id === id)) return 'Rota não encontrada.';
    setRotas(anteriores => anteriores.filter(item => item.id !== id));
    return null;
  }

  function salvarViagem(id: number | undefined, rotaId: number, onibusId: number, data: string, horarioPartida: string, horarioChegadaPrevisto: string, status: StatusViagem, motivo: string) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    if (!rotas.some(item => item.id === rotaId) || !onibus.some(item => item.id === onibusId)) return 'Selecione uma rota e um ônibus cadastrados.';
    if (!/^\d{4}-\d{2}-\d{2}$/.test(data) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horarioPartida) || !/^([01]\d|2[0-3]):[0-5]\d$/.test(horarioChegadaPrevisto)) return 'Informe data e horários válidos.';
    if (status !== 'normal' && !motivo.trim()) return 'Informe o motivo do atraso ou cancelamento.';
    if (id === undefined) {
      setViagens(anteriores => [...anteriores, new Viagem(Math.max(0, ...anteriores.map(item => item.id)) + 1, rotaId, onibusId, data, horarioPartida, horarioChegadaPrevisto, status, motivo.trim())]);
    } else {
      if (!viagens.some(item => item.id === id)) return 'Viagem não encontrada.';
      setViagens(anteriores => anteriores.map(item => item.id === id ? new Viagem(id, rotaId, onibusId, data, horarioPartida, horarioChegadaPrevisto, status, motivo.trim()) : item));
    }
    return null;
  }

  function excluirViagem(id: number) {
    if (usuario?.perfil !== 'administrador') return 'Perfil não autorizado.';
    if (!viagens.some(item => item.id === id)) return 'Viagem não encontrada.';
    setPassagens(anteriores => anteriores.filter(item => item.viagemId !== id));
    setNotificacoes(anteriores => anteriores.filter(item => item.viagemId !== id));
    setViagens(anteriores => anteriores.filter(item => item.id !== id));
    return null;
  }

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
      usuario, usuarios, onibus, rotas, viagens, passagens, notificacoes,
      entrar: setUsuario, sair: () => setUsuario(null), comprar, cancelarPassagem, atualizarViagem,
      salvarFuncionario, definirFuncionarioAtivo, salvarOnibus, excluirOnibus, salvarRota, excluirRota, salvarViagem, excluirViagem,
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
