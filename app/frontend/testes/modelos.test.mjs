import { test } from 'node:test';
import assert from 'node:assert/strict';
import { Onibus, Passagem, Viagem, lugaresLivres, proximaPoltrona } from '../src/modelos.ts';

test('conta somente passagens ativas da viagem e reutiliza poltrona cancelada', () => {
  const viagem = new Viagem(1, 1, 1, '2027-01-15', '07:00', '09:00', 'normal', '');
  const onibus = new Onibus(1, 'ABC-1234', 'Modelo', 2);
  const passagens = [
    new Passagem(1, 1, 'Ana', '84', 1, 'cancelada', '2027-01-01'),
    new Passagem(2, 1, 'Bia', '84', 2, 'ativa', '2027-01-01'),
    new Passagem(3, 2, 'Caio', '84', 1, 'ativa', '2027-01-01'),
  ];
  assert.equal(lugaresLivres(viagem, onibus, passagens), 1);
  assert.equal(proximaPoltrona(viagem, onibus, passagens), 1);
});

test('viagem lotada não oferece poltrona', () => {
  const viagem = new Viagem(1, 1, 1, '2027-01-15', '07:00', '09:00', 'normal', '');
  const onibus = new Onibus(1, 'ABC-1234', 'Modelo', 1);
  const passagens = [new Passagem(1, 1, 'Ana', '84', 1, 'ativa', '2027-01-01')];
  assert.equal(lugaresLivres(viagem, onibus, passagens), 0);
  assert.equal(proximaPoltrona(viagem, onibus, passagens), undefined);
});
