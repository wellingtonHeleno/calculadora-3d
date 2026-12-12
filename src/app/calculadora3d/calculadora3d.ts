import { Component, computed, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface PerfilImpressora {
  id: string;
  nome: string;
  potenciaWatts: number;
  valorMaquina: number;
  vidaUtilHoras: number;
  manutencaoHora: number;
}

export interface MaterialPreset {
  nome: string;
  precoKg: number;
  densidade: number;
}

@Component({
  selector: 'app-calculadora3d',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './calculadora3d.html',
  styleUrl: './calculadora3d.css'
})
export class Calculadora3dComponent {
  // Perfis pré-configurados
  readonly perfisImpressora: PerfilImpressora[] = [
 {
  id: 'bambu-mini',
  nome: 'Bambu Lab A1 mini',
  potenciaWatts: 80,        // Média oficial em PLA (~75W em PETG; pico de 150W só no aquecimento inicial)
  valorMaquina: 2150,       // Média no Brasil sem AMS (~R$ 3.300 se for a versão Combo com AMS Lite)
  vidaUtilHoras: 3000,
  manutencaoHora: 0.45      // Bicos quick-swap, lubrificação de eixos lineares e placa PEI
}
  ];

  readonly materiaisPreset: MaterialPreset[] = [
    { nome: 'PLA Comum / Silk', precoKg: 110, densidade: 1.24 },
    { nome: 'PETG', precoKg: 125, densidade: 1.27 },
    { nome: 'ABS / ASA', precoKg: 135, densidade: 1.04 },
    { nome: 'TPU (Flexível)', precoKg: 165, densidade: 1.21 }
  ];

  // Identificação do Projeto
  nomePeca = signal<string>('Suporte / Chaveiro Personalizado');
  quantidade = signal<number>(1);
  perfilSelecionadoId = signal<string>('bambu');

  // 1. Filamento e Perdas
  pesoPecaGramas = signal<number>(45);
  pesoSuportePurgaGramas = signal<number>(8);
  precoRoloKg = signal<number>(110);
  taxaFalhaDesperdicio = signal<number>(10); // %

  // 2. Tempo e Energia
  horasImpressao = signal<number>(2);
  minutosImpressao = signal<number>(30);
  potenciaWatts = signal<number>(130);
  tarifaKwh = signal<number>(1.20); // Média RJ (Enel/Light c/ impostos)

  // 3. Máquina e Depreciação
  valorImpressora = signal<number>(4500);
  vidaUtilHoras = signal<number>(3000);
  custoManutencaoHora = signal<number>(0.65);

  // 4. Pós-processamento, Insumos e Mão de Obra
  minutosMaoDeObra = signal<number>(15);
  valorHoraTrabalho = signal<number>(35);
  insumosExtras = signal<number>(2.50); // Argola chaveiro, primer, tinta, lixa, imã
  embalagem = signal<number>(1.50);

  // 5. Margem e Taxas de Venda
  margemLucro = signal<number>(100); // % sobre o custo
  taxaPlataforma = signal<number>(0); // Ex: 0% Direto/Pix, 14% Shopee, 16% Mercado Livre
  taxaFixaPlataforma = signal<number>(0); // Ex: R$ 4,00 por item em marketplaces

  copiado = signal<boolean>(false);

  // Cálculos Reativos
  tempoTotalHoras = computed(() => {
    return this.horasImpressao() + this.minutosImpressao() / 60;
  });

  pesoTotalComPerda = computed(() => {
    const base = this.pesoPecaGramas() + this.pesoSuportePurgaGramas();
    return base * (1 + this.taxaFalhaDesperdicio() / 100);
  });

  custoFilamento = computed(() => {
    return (this.pesoTotalComPerda() / 1000) * this.precoRoloKg();
  });

  custoEnergia = computed(() => {
    const kwhConsumido = (this.potenciaWatts() / 1000) * this.tempoTotalHoras();
    return kwhConsumido * this.tarifaKwh();
  });

  custoDepreciacaoManutencao = computed(() => {
    const depreciacaoHora =
      this.vidaUtilHoras() > 0 ? this.valorImpressora() / this.vidaUtilHoras() : 0;
    return (depreciacaoHora + this.custoManutencaoHora()) * this.tempoTotalHoras();
  });

  custoPosProcessamento = computed(() => {
    const maoDeObra = (this.minutosMaoDeObra() / 60) * this.valorHoraTrabalho();
    return maoDeObra + this.insumosExtras() + this.embalagem();
  });

  custoProducaoLote = computed(() => {
    return (
      this.custoFilamento() +
      this.custoEnergia() +
      this.custoDepreciacaoManutencao() +
      this.custoPosProcessamento()
    );
  });

  custoUnitario = computed(() => {
    const qtd = Math.max(1, this.quantidade());
    return this.custoProducaoLote() / qtd;
  });

  precoVendaDiretaLote = computed(() => {
    return this.custoProducaoLote() * (1 + this.margemLucro() / 100);
  });

  // Cálculo reverso para não perder margem com comissão de marketplace
  precoFinalLote = computed(() => {
    const alvoLiquido = this.precoVendaDiretaLote();
    const taxaPercentual = Math.min(90, Math.max(0, this.taxaPlataforma())) / 100;
    const taxaFixaTotal = this.taxaFixaPlataforma() * Math.max(1, this.quantidade());
    return (alvoLiquido + taxaFixaTotal) / (1 - taxaPercentual);
  });

  precoFinalUnitario = computed(() => {
    const qtd = Math.max(1, this.quantidade());
    return this.precoFinalLote() / qtd;
  });

  lucroLiquidoLote = computed(() => {
    const taxaPercentual = Math.min(90, Math.max(0, this.taxaPlataforma())) / 100;
    const taxaFixaTotal = this.taxaFixaPlataforma() * Math.max(1, this.quantidade());
    const recebidoLiquido = this.precoFinalLote() * (1 - taxaPercentual) - taxaFixaTotal;
    return recebidoLiquido - this.custoProducaoLote();
  });

  // Percentuais para a barra de composição de custos
  composicaoPercentual = computed(() => {
    const total = this.custoProducaoLote() || 1;
    return {
      filamento: (this.custoFilamento() / total) * 100,
      energia: (this.custoEnergia() / total) * 100,
      maquina: (this.custoDepreciacaoManutencao() / total) * 100,
      trabalho: (this.custoPosProcessamento() / total) * 100
    };
  });

  selecionarPerfil(id: string): void {
    this.perfilSelecionadoId.set(id);
    const perfil = this.perfisImpressora.find((p) => p.id === id);
    if (perfil) {
      this.potenciaWatts.set(perfil.potenciaWatts);
      this.valorImpressora.set(perfil.valorMaquina);
      this.vidaUtilHoras.set(perfil.vidaUtilHoras);
      this.custoManutencaoHora.set(perfil.manutencaoHora);
    }
  }

  aplicarMaterial(precoKg: number): void {
    this.precoRoloKg.set(precoKg);
  }

  aplicarCanalVenda(taxaPercent: number, taxaFixa: number): void {
    this.taxaPlataforma.set(taxaPercent);
    this.taxaFixaPlataforma.set(taxaFixa);
  }

  copiarOrcamento(): void {
    const fmt = (v: number) =>
      v.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const texto = [
      `*ORÇAMENTO IMPRESSÃO 3D*`,
      `• *Item:* ${this.nomePeca()}`,
      `• *Quantidade:* ${this.quantidade()} un.`,
      `• *Peso total estimado:* ${this.pesoTotalComPerda().toFixed(0)}g`,
      `• *Valor Unitário:* ${fmt(this.precoFinalUnitario())}`,
      `• *Valor Total:* ${fmt(this.precoFinalLote())}`
    ].join('\n');

    navigator.clipboard.writeText(texto).then(() => {
      this.copiado.set(true);
      setTimeout(() => this.copiado.set(false), 2500);
    });
  }
}