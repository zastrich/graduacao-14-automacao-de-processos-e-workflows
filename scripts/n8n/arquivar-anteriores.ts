/**
 * Desativa (e opcionalmente arquiva) os workflows que vieram na base copiada do
 * trabalho anterior ([Meta] Núcleo Gerador, [Meta] Criador, [IA] Férias, [IA] Reclamações v1),
 * para não competirem com os novos (W1.T4 do plano). Não apaga nada.
 *
 * Uso: tsx arquivar-anteriores.ts            # lista o que seria desativado
 *      tsx arquivar-anteriores.ts --aplicar  # desativa
 */
import { criarCliente } from './lib/api.ts';
import { lerEstado } from './lib/estado.ts';

const aplicar = process.argv.includes('--aplicar');
const cliente = criarCliente();
const nossos = new Set(Object.values(lerEstado().workflows).map((w) => w.id));
const r = await cliente.request<{ data: Array<{ id: string; name: string; active: boolean }> }>('/workflows?limit=250');
const alvo = r.data.filter((w) => !nossos.has(w.id) && /^\[(Meta|IA)\]/.test(w.name));
for (const w of alvo) {
  if (!w.active) {
    console.log(`– já inativo: ${w.name} (${w.id})`);
    continue;
  }
  if (!aplicar) {
    console.log(`• seria desativado: ${w.name} (${w.id})`);
    continue;
  }
  await cliente.request(`/workflows/${w.id}/deactivate`, { method: 'POST' });
  console.log(`✔ desativado: ${w.name} (${w.id})`);
}
if (!alvo.length) console.log('Nenhum workflow do trabalho anterior encontrado.');
