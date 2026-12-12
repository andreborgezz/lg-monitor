export type OrcamentoStatus = "ABERTO" | "APROVADO" | "RECUSADO" | "ENTREGUE";

export type UsoResponse = {
  geradoEm: string;
  resumo: {
    ultimoLoginEm: string | null;
    loginsUltimos7Dias: number;
    loginsUltimos30Dias: number;
    orcamentosTotal: number;
    orcamentosUltimos7Dias: number;
    orcamentosUltimos30Dias: number;
    pdfsGeradosTotal: number;
    pdfsGeradosUltimos30Dias: number;
    emailsEnviadosTotal: number;
    emailsEnviadosUltimos30Dias: number;
    empresasTotal: number;
    mecanicosAtivos: number;
  };
  porStatus: Record<OrcamentoStatus, number>;
  valores: {
    totalAcumulado: string;
    aprovadosEEntregues: string;
    ultimos30Dias: string;
  };
  orcamentosPorDia: {
    dia: string;
    quantidade: number;
    valor: string;
  }[];
  eventosPorDia: {
    dia: string;
    logins: number;
    pdfs: number;
    emails: number;
  }[];
  ultimosEventos: {
    tipo: string;
    criadoEm: string;
    usuarioNome?: string | null;
  }[];
};
