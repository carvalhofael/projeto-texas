import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import * as XLSX from "xlsx";
import {
  Download,
  Search,
  MessageSquare,
  FileText,
  Filter,
  CheckCircle,
  Clock,
  AlertTriangle,
  ExternalLink,
} from "lucide-react";

const STATUS_OPTIONS = [
  "Em Digitação",
  "Digitado",
  "Em Análise",
  "Contrato Liberado",
  "Aguardando Implantação",
  "Implantada",
  "Pendência",
  "Refazer",
  "Declinada",
  "Cancelada",
];

export function AdminDashboard() {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("Todos");
  const [selectedOperator, setSelectedOperator] = useState("Todas");

  useEffect(() => {
    fetchProposals();
  }, []);

  const fetchProposals = async () => {
    setLoading(true);
    try {
      // Busca propostas unindo com o perfil do corretor
      const { data, error } = await supabase
        .from("proposals")
        .select(
          `
          *,
          profiles:corretor_id (name)
        `,
        )
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProposals(data || []);
    } catch (err) {
      console.error("Erro ao buscar propostas:", err.message);
    } finally {
      setLoading(false);
    }
  };

  // Atualizar o Status da Proposta
  const handleStatusChange = async (proposalId, newStatus) => {
    try {
      const { error } = await supabase
        .from("proposals")
        .update({ status: newStatus, updated_at: new Date().toISOString() })
        .eq("id", proposalId);

      if (error) throw error;

      setProposals((prev) =>
        prev.map((p) =>
          p.id === proposalId ? { ...p, status: newStatus } : p,
        ),
      );
    } catch (err) {
      alert("Erro ao atualizar status: " + err.message);
    }
  };

  // Gerar link de validação via WhatsApp (Anti-fraude)
  const openWhatsAppVerification = (proposal) => {
    const rawPhone = proposal.client_phone
      ? proposal.client_phone.replace(/\D/g, "")
      : "";
    const formattedPhone =
      rawPhone.length <= 11 && !rawPhone.startsWith("55")
        ? `55${rawPhone}`
        : rawPhone;

    const message = encodeURIComponent(
      `Olá ${proposal.client_name}, aqui é da equipe de auditoria da Corretora. ` +
        `Estamos confirmando a sua proposta do plano ${proposal.operator_name}. ` +
        `Você confirma a contratação deste plano?`,
    );

    window.open(`https://wa.me/${formattedPhone}?text=${message}`, "_blank");
  };

  // Exportar dados filtrados para Excel
  const exportToExcel = () => {
    const exportData = filteredProposals.map((p) => ({
      "ID Proposta": p.id,
      "Data Envio": new Date(p.created_at).toLocaleDateString("pt-BR"),
      Corretor: p.profiles?.name || "Não informado",
      Operadora: p.operator_name,
      Cliente: p.client_name,
      "CPF/CNPJ": p.client_cpf_cnpj,
      Telefone: p.client_phone,
      "Cidade/UF": `${p.city || ""}/${p.state || ""}`,
      Status: p.status,
      "Anti-fraude": p.antifraud_status,
      "Doc. Identidade": p.doc_id_url || "N/A",
      "Doc. Endereço": p.doc_address_url || "N/A",
    }));

    const worksheet = XLSX.utils.json_to_sheet(exportData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Propostas");
    XLSX.writeFile(
      workbook,
      `Relatorio_Propostas_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  // Lógica de Filtro
  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.client_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.client_cpf_cnpj.includes(searchTerm) ||
      (p.profiles?.name &&
        p.profiles.name.toLowerCase().includes(searchTerm.toLowerCase()));

    const matchesStatus =
      selectedStatus === "Todos" || p.status === selectedStatus;
    const matchesOperator =
      selectedOperator === "Todas" || p.operator_name === selectedOperator;

    return matchesSearch && matchesStatus && matchesOperator;
  });

  return (
    <div className="space-y-6 text-left">
      {/* Barra de Ações e Filtros */}
      <div className="bg-slate-800 p-5 rounded-xl border border-slate-700 space-y-4">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div>
            <h2 className="text-xl font-bold text-white flex items-center gap-2">
              <FileText className="w-5 h-5 text-blue-500" /> Painel de Gestão de
              Propostas
            </h2>
            <p className="text-slate-400 text-sm">
              Total de propostas encontradas: {filteredProposals.length}
            </p>
          </div>

          <button
            onClick={exportToExcel}
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-4 py-2.5 rounded-lg flex items-center gap-2 transition-colors text-sm"
          >
            <Download className="w-4 h-4" /> Exportar para Excel
          </button>
        </div>

        {/* Filtros de Busca */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-slate-700">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Buscar por cliente, CPF ou corretor..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-9 p-2 text-sm text-white focus:outline-none focus:border-blue-500"
            />
          </div>

          <div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="Todos">Todos os Status</option>
              {STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div>
            <select
              value={selectedOperator}
              onChange={(e) => setSelectedOperator(e.target.value)}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-sm text-white focus:outline-none focus:border-blue-500"
            >
              <option value="Todas">Todas as Operadoras</option>
              <option value="Hapvida">Hapvida</option>
              <option value="Unimed">Unimed</option>
              <option value="Liv Saúde - Qualicorp">
                Liv Saúde - Qualicorp
              </option>
              <option value="Sulamérica - Qualicorp">
                Sulamérica - Qualicorp
              </option>
              <option value="Outra">Outra</option>
            </select>
          </div>
        </div>
      </div>

      {/* Tabela de Propostas */}
      {loading ? (
        <div className="bg-slate-800 p-8 rounded-xl text-center text-slate-400">
          Carregando propostas...
        </div>
      ) : filteredProposals.length === 0 ? (
        <div className="bg-slate-800 p-8 rounded-xl text-center text-slate-400 border border-slate-700">
          Nenhuma proposta cadastrada com esses filtros.
        </div>
      ) : (
        <div className="overflow-x-auto bg-slate-800 rounded-xl border border-slate-700 shadow-lg">
          <table className="w-full text-sm text-left text-slate-300">
            <thead className="bg-slate-700/60 text-slate-200 text-xs uppercase tracking-wider">
              <tr>
                <th className="p-4">Cliente / CPF</th>
                <th className="p-4">Operadora</th>
                <th className="p-4">Corretor</th>
                <th className="p-4">Status Atual</th>
                <th className="p-4">Documentos</th>
                <th className="p-4 text-center">Ações Anti-fraude</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700">
              {filteredProposals.map((proposal) => (
                <tr
                  key={proposal.id}
                  className="hover:bg-slate-750 transition-colors"
                >
                  <td className="p-4">
                    <div className="font-semibold text-white">
                      {proposal.client_name}
                    </div>
                    <div className="text-xs text-slate-400">
                      CPF/CNPJ: {proposal.client_cpf_cnpj}
                    </div>
                    <div className="text-xs text-slate-400">
                      {proposal.client_phone}
                    </div>
                  </td>
                  <td className="p-4">
                    <span className="bg-slate-700 text-blue-400 font-medium px-2.5 py-1 rounded border border-slate-600 text-xs">
                      {proposal.operator_name}
                    </span>
                  </td>
                  <td className="p-4 font-medium text-slate-300">
                    {proposal.profiles?.name || "Corretor Desconhecido"}
                  </td>
                  <td className="p-4">
                    <select
                      value={proposal.status}
                      onChange={(e) =>
                        handleStatusChange(proposal.id, e.target.value)
                      }
                      className="bg-slate-900 border border-slate-600 rounded p-1.5 text-xs text-white focus:outline-none focus:border-blue-500"
                    >
                      {STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td className="p-4">
                    <div className="flex flex-col gap-1 text-xs">
                      {proposal.doc_id_url ? (
                        <a
                          href={proposal.doc_id_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" /> Identidade
                        </a>
                      ) : (
                        <span className="text-slate-500">Sem Doc. ID</span>
                      )}

                      {proposal.doc_address_url ? (
                        <a
                          href={proposal.doc_address_url}
                          target="_blank"
                          rel="noreferrer"
                          className="text-blue-400 hover:underline flex items-center gap-1"
                        >
                          <ExternalLink className="w-3 h-3" /> Endereço
                        </a>
                      ) : null}
                    </div>
                  </td>
                  <td className="p-4 text-center">
                    <button
                      onClick={() => openWhatsAppVerification(proposal)}
                      className="bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white border border-emerald-500/40 font-medium px-3 py-1.5 rounded-lg transition-colors text-xs flex items-center gap-1.5 mx-auto"
                      title="Abrir WhatsApp para confirmar contratação com cliente"
                    >
                      <MessageSquare className="w-3.5 h-3.5" /> Confirmar no WA
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
