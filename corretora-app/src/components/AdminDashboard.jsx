import React, { useState, useEffect } from "react";
import { supabase } from "../lib/supabase";
import * as XLSX from "xlsx";
import {
  Search,
  Download,
  FileText,
  CheckCircle,
  XCircle,
  Clock,
  MessageSquare,
  RefreshCw,
  LogOut,
  ExternalLink,
} from "lucide-react";

export default function AdminDashboard({ session }) {
  const [proposals, setProposals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  // Buscar propostas do Supabase
  const fetchProposals = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from("proposals")
        .select("*")
        .order("created_at", { ascending: false });

      if (error) throw error;
      setProposals(data || []);
    } catch (error) {
      console.error("Erro ao buscar propostas:", error.message);
      alert("Erro ao carregar propostas.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProposals();
  }, []);

  // Alterar Status de uma proposta
  const handleStatusChange = async (id, newStatus) => {
    try {
      const { error } = await supabase
        .from("proposals")
        .update({ status: newStatus })
        .eq("id", id);

      if (error) throw error;

      setProposals((prev) =>
        prev.map((p) => (p.id === id ? { ...p, status: newStatus } : p)),
      );
    } catch (error) {
      console.error("Erro ao atualizar status:", error.message);
      alert("Erro ao atualizar status da proposta.");
    }
  };

  // Enviar mensagem no WhatsApp (Validação Anti-fraude)
  const handleWhatsAppClick = (proposal) => {
    const rawPhone = proposal.phone || "";
    const cleanPhone = rawPhone.replace(/\D/g, "");
    const phoneWithDDI = cleanPhone.startsWith("55")
      ? cleanPhone
      : `55${cleanPhone}`;

    const message = encodeURIComponent(
      `Olá, ${proposal.full_name}! Sou da equipe de auditoria e estou entrando em contato sobre a sua proposta de plano de saúde (${proposal.operator}). Poderia confirmar seus dados?`,
    );

    window.open(`https://wa.me/${phoneWithDDI}?text=${message}`, "_blank");
  };

  // Exportar dados para Excel (.xlsx)
  const exportToExcel = () => {
    if (proposals.length === 0) {
      alert("Não há dados para exportar.");
      return;
    }

    const dataToExport = filteredProposals.map((p) => ({
      ID: p.id,
      "Data de Criação": new Date(p.created_at).toLocaleDateString("pt-BR"),
      "Nome do Titular": p.full_name,
      CPF: p.cpf,
      Telefone: p.phone,
      Operadora: p.operator,
      "Tipo de Plano": p.plan_type,
      CEP: p.cep,
      Cidade: p.city,
      UF: p.uf,
      Status: p.status,
    }));

    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Propostas");
    XLSX.writeFile(
      workbook,
      `Relatorio_Propostas_${new Date().toISOString().slice(0, 10)}.xlsx`,
    );
  };

  // Logout
  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  // Filtros de busca
  const filteredProposals = proposals.filter((p) => {
    const matchesSearch =
      p.full_name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      p.cpf?.includes(searchTerm) ||
      p.operator?.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "ALL" || p.status === statusFilter;

    return matchesSearch && matchesStatus;
  });

  // Estilização das badges de status
  const getStatusBadge = (status) => {
    switch (status) {
      case "APPROVED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400">
            <CheckCircle className="w-3.5 h-3.5" /> Aprovado
          </span>
        );
      case "REJECTED":
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 dark:bg-rose-900/30 dark:text-rose-400">
            <XCircle className="w-3.5 h-3.5" /> Recusado
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-400">
            <Clock className="w-3.5 h-3.5" /> Em Análise
          </span>
        );
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-4 sm:p-6 lg:p-8">
      {/* Header */}
      <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Painel Administrativo
          </h1>
          <p className="text-sm text-slate-500 dark:text-slate-400">
            Gerenciamento e auditoria de propostas
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={fetchProposals}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700 transition"
          >
            <RefreshCw className="w-4 h-4" /> Atualizar
          </button>
          <button
            onClick={exportToExcel}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white transition shadow-sm"
          >
            <Download className="w-4 h-4" /> Exportar Excel
          </button>
          <button
            onClick={handleLogout}
            className="flex items-center gap-2 px-3.5 py-2 text-sm font-medium rounded-lg bg-rose-600 hover:bg-rose-700 text-white transition"
          >
            <LogOut className="w-4 h-4" /> Sair
          </button>
        </div>
      </div>

      {/* Barra de Busca e Filtros */}
      <div className="max-w-7xl mx-auto mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 relative">
          <Search className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Buscar por nome, CPF ou operadora..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          />
        </div>

        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2.5 px-3 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
          >
            <option value="ALL">Todos os Status</option>
            <option value="PENDING">Em Análise</option>
            <option value="APPROVED">Aprovados</option>
            <option value="REJECTED">Recusados</option>
          </select>
        </div>
      </div>

      {/* Tabela de Propostas */}
      <div className="max-w-7xl mx-auto bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden">
        {loading ? (
          <div className="p-12 text-center text-slate-500">
            Carregando propostas...
          </div>
        ) : filteredProposals.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            Nenhuma proposta encontrada.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-700/50 border-b border-slate-200 dark:border-slate-700 text-slate-500 dark:text-slate-400 font-medium uppercase text-xs">
                <tr>
                  <th className="px-6 py-4">Cliente / CPF</th>
                  <th className="px-6 py-4">Plano / Operadora</th>
                  <th className="px-6 py-4">Localização</th>
                  <th className="px-6 py-4">Documentos</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Ações / Anti-fraude</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-700">
                {filteredProposals.map((proposal) => (
                  <tr
                    key={proposal.id}
                    className="hover:bg-slate-50/50 dark:hover:bg-slate-700/30 transition"
                  >
                    <td className="px-6 py-4">
                      <div className="font-semibold text-slate-900 dark:text-slate-100">
                        {proposal.full_name}
                      </div>
                      <div className="text-xs text-slate-500">
                        CPF: {proposal.cpf}
                      </div>
                      <div className="text-xs text-slate-500">
                        Tel: {proposal.phone}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="font-medium text-slate-800 dark:text-slate-200">
                        {proposal.operator}
                      </div>
                      <div className="text-xs text-slate-500">
                        {proposal.plan_type}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-xs text-slate-600 dark:text-slate-400">
                      <div>
                        {proposal.city} - {proposal.uf}
                      </div>
                      <div>CEP: {proposal.cep}</div>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex flex-col gap-1 text-xs">
                        {proposal.document_url && (
                          <a
                            href={proposal.document_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" /> Doc. Pessoal{" "}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                        {proposal.address_proof_url && (
                          <a
                            href={proposal.address_proof_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline flex items-center gap-1"
                          >
                            <FileText className="w-3.5 h-3.5" /> Comp. Endereço{" "}
                            <ExternalLink className="w-3 h-3" />
                          </a>
                        )}
                      </div>
                    </td>

                    <td className="px-6 py-4">
                      {getStatusBadge(proposal.status)}
                    </td>

                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        {/* Seletor para alterar status */}
                        <select
                          value={proposal.status}
                          onChange={(e) =>
                            handleStatusChange(proposal.id, e.target.value)
                          }
                          className="py-1 px-2 text-xs rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-700 dark:text-slate-300 focus:outline-none"
                        >
                          <option value="PENDING">Em Análise</option>
                          <option value="APPROVED">Aprovar</option>
                          <option value="REJECTED">Recusar</option>
                        </select>

                        {/* Botão de WhatsApp Anti-fraude */}
                        <button
                          onClick={() => handleWhatsAppClick(proposal)}
                          title="Validar via WhatsApp"
                          className="p-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white transition"
                        >
                          <MessageSquare className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
