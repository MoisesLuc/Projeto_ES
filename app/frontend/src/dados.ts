import { Administrador, Atendente, Cliente, Notificacao, Onibus, Passagem, Rota, Usuario, Viagem } from './modelos';

export const usuariosIniciais: Usuario[] = [
  new Cliente(1, 'Ana Silva', 'ana@exemplo.com', '(84) 99999-1000', true),
  new Atendente(2, 'Carlos Souza', 'carlos@exemplo.com', '(84) 99999-2000', true),
  new Administrador(3, 'Maria Costa', 'maria@exemplo.com', '(84) 99999-3000', true),
];

export const onibus: Onibus[] = [
  new Onibus(1, 'ABC-1234', 'Marcopolo Viaggio', 40),
  new Onibus(2, 'DEF-5678', 'Mercedes-Benz', 32),
];

export const rotas: Rota[] = [
  new Rota(1, 'Caicó', 'Currais Novos', ['São José do Seridó', 'Cruzeta']),
  new Rota(2, 'Currais Novos', 'Natal', ['Santa Cruz']),
  new Rota(3, 'Natal', 'Caicó', ['Santa Cruz', 'Currais Novos']),
];

export const viagensIniciais: Viagem[] = [
  new Viagem(1, 1, 1, '2027-01-15', '07:00', '09:00', 'normal', ''),
  new Viagem(2, 2, 2, '2027-01-15', '10:00', '13:30', 'atrasada', 'Manutenção do veículo'),
  new Viagem(3, 3, 1, '2027-01-16', '14:00', '19:00', 'normal', ''),
];

export const passagensIniciais: Passagem[] = [
  new Passagem(1, 1, 'Ana Silva', '(84) 99999-1000', 1, 'ativa', '2026-12-01', 1),
  new Passagem(2, 2, 'José Alves', '(84) 99999-4000', 1, 'ativa', '2026-12-02', undefined, 2),
];

export const notificacoesIniciais: Notificacao[] = [];
