'use client';

import { useState, useEffect } from 'react';
import { RefreshCw, Zap } from 'lucide-react';
import Navbar from '@/components/Navbar';

interface Occurrence {
  id: number;
  occurrence_id: number;
  occurrence_description: string | null;
  observation: string | null;
  driver_name: string | null;
  driver_phone: string | null;
  driver_tags: string | null;
  document_number: string | null;
  nro_pedido: number | null;
  lote: string | null;
  dt_emissao: string | null;
  dt_ult_finaliza: string | null;
  razao_social: string | null;
  fantasia: string | null;
  cgc: string | null;
  cidade: string | null;
  sigla_estado: string | null;
  created_at: string;
}

export default function Occurrences() {
  const [occurrences, setOccurrences] = useState<Occurrence[]>([]);
  const [loading, setLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadOccurrences();
  }, []);

  const loadOccurrences = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await fetch('/api/orders/occurrences');
      if (!res.ok) throw new Error('Erro ao carregar ocorrências');
      const data = await res.json();
      setOccurrences(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  };

  const handleSync = async () => {
    try {
      setSyncing(true);
      setError(null);
      const res = await fetch('/api/orders');
      if (!res.ok) throw new Error('Erro ao sincronizar');
      await loadOccurrences();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro na sincronização');
    } finally {
      setSyncing(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50">
      <Navbar />

      <div className="max-w-screen-2xl mx-auto px-4 sm:px-6 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">Ocorrências</h1>
            <p className="text-slate-500 mt-1">Listagem de ocorrências sincronizadas</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={loadOccurrences}
              disabled={loading || syncing}
              className="btn-secondary disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4" />
              Recarregar
            </button>
            <button
              onClick={handleSync}
              disabled={loading || syncing}
              className="btn-primary disabled:opacity-50"
            >
              <Zap className="w-4 h-4" />
              {syncing ? 'Sincronizando...' : 'Sincronizar'}
            </button>
          </div>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6">
            {error}
          </div>
        )}

        {loading ? (
          <div className="text-center py-12">
            <p className="text-slate-500">Carregando ocorrências...</p>
          </div>
        ) : occurrences.length === 0 ? (
          <div className="text-center py-12 card">
            <p className="text-slate-500">Nenhuma ocorrência encontrada</p>
            <p className="text-slate-400 text-sm mt-2">Clique em "Sincronizar" para buscar dados</p>
          </div>
        ) : (
          <div className="grid gap-4">
            {occurrences.map((occ) => (
              <div key={occ.id} className="card p-6">
                <div className="grid md:grid-cols-2 gap-6">
                  {/* Ocorrência */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">
                      Ocorrência
                    </h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">ID</dt>
                        <dd className="text-sm font-medium text-slate-900">
                          {occ.occurrence_id}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Descrição</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.occurrence_description || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Observação</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.observation || '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Motorista */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">
                      Motorista
                    </h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Nome</dt>
                        <dd className="text-sm font-medium text-slate-900">
                          {occ.driver_name || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Telefone</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.driver_phone || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Tags</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.driver_tags || '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Documento */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">
                      Documento
                    </h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Número NF</dt>
                        <dd className="text-sm font-medium text-slate-900">
                          {occ.document_number || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Lote</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.lote || '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Pedido (DB2) */}
                  <div>
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">
                      Pedido (DB2)
                    </h3>
                    <dl className="space-y-3">
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">NRO Pedido</dt>
                        <dd className="text-sm font-medium text-slate-900">
                          {occ.nro_pedido || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Dt. Emissão</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.dt_emissao
                            ? new Date(occ.dt_emissao).toLocaleDateString('pt-BR')
                            : '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Dt. Finalização</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.dt_ult_finaliza
                            ? new Date(occ.dt_ult_finaliza).toLocaleDateString('pt-BR')
                            : '—'}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Cliente (DB2) */}
                  <div className="md:col-span-2">
                    <h3 className="text-sm font-semibold text-slate-600 uppercase tracking-wide mb-4">
                      Cliente (DB2)
                    </h3>
                    <dl className="grid md:grid-cols-3 gap-3">
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">CNPJ</dt>
                        <dd className="text-sm font-medium text-slate-900">
                          {occ.cgc || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Razão Social</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.razao_social || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Fantasia</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.fantasia || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Cidade</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.cidade || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Estado</dt>
                        <dd className="text-sm text-slate-700">
                          {occ.sigla_estado || '—'}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-xs text-slate-500 uppercase">Registrado em</dt>
                        <dd className="text-sm text-slate-700">
                          {new Date(occ.created_at).toLocaleDateString('pt-BR')}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
