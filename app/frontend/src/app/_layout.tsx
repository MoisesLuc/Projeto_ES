import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ProvedorDigiBus } from '../contexto';
import { Painel } from '../painel';

export default function Layout() {
  return (
    <ProvedorDigiBus>
      <StatusBar style="light" />
      <Painel><Stack screenOptions={{ headerShown: false }} /></Painel>
    </ProvedorDigiBus>
  );
}
