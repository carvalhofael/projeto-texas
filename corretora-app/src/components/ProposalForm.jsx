import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { FileUp, Send, CheckCircle2, AlertCircle } from "lucide-react";

export function ProposalForm({ userId, onSuccess }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const [formData, setFormData] = useState({
    operator_name: "Unimed",
    client_name: "",
    client_cpf_cnpj: "",
    client_phone: "",
    cep: "",
    street: "",
    number: "",
    complement: "",
    neighborhood: "",
    city: "",
    state: "",
    notes: "",
  });

  const [docIdFile, setDocIdFile] = useState(null);
  const [docAddressFile, setDocAddressFile] = useState(null);
  const [docCnpjFile, setDocCnpjFile] = useState(null);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  // Função segura para upload de arquivos
  const uploadFile = async (file, pathFolder) => {
    if (!file) return null;

    // Sanitiza o nome do arquivo para evitar caracteres inválidos na URL
    const fileExt = file.name.split(".").pop();
    const cleanFileName = file.name.replace(/[^a-zA-Z0-9]/g, "_").toLowerCase();

    const filePath = `${pathFolder}/${Date.now()}_${cleanFileName}.${fileExt}`;

    const { error: uploadError } = await supabase.storage
      .from("documentos-propostas")
      .upload(filePath, file, {
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) throw uploadError;

    const { data } = supabase.storage
      .from("documentos-propostas")
      .getPublicUrl(filePath);

    return data.publicUrl;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    setSuccess(false);

    try {
      // 1. Upload dos arquivos (se fornecidos)
      let doc_id_url = null;
      let doc_address_url = null;
      let doc_cnpj_url = null;

      if (docIdFile) doc_id_url = await uploadFile(docIdFile, "identidade");
      if (docAddressFile)
        doc_address_url = await uploadFile(docAddressFile, "enderecos");
      if (docCnpjFile) doc_cnpj_url = await uploadFile(docCnpjFile, "cnpj");

      // 2. Inserir no Supabase
      const { error: insertError } = await supabase.from("proposals").insert([
        {
          corretor_id: userId,
          ...formData,
          doc_id_url,
          doc_address_url,
          doc_cnpj_url,
          status: "Em Digitação",
          antifraud_status: "Pendente",
        },
      ]);

      if (insertError) throw insertError;

      setSuccess(true);
      setFormData({
        operator_name: "Unimed",
        client_name: "",
        client_cpf_cnpj: "",
        client_phone: "",
        cep: "",
        street: "",
        number: "",
        complement: "",
        neighborhood: "",
        city: "",
        state: "",
        notes: "",
      });
      setDocIdFile(null);
      setDocAddressFile(null);
      setDocCnpjFile(null);

      if (onSuccess) onSuccess();
    } catch (err) {
      console.error("Erro no envio:", err);
      setError(err.message || "Erro ao enviar a proposta.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 shadow-lg text-left">
      <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
        <Send className="w-5 h-5 text-blue-500" /> Cadastrar Nova Proposta
      </h2>

      {error && (
        <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-4 flex items-center gap-2">
          <AlertCircle className="w-5 h-5" /> {error}
        </div>
      )}

      {success && (
        <div className="bg-emerald-500/10 border border-emerald-500/50 text-emerald-400 p-3 rounded-lg text-sm mb-4 flex items-center gap-2">
          <CheckCircle2 className="w-5 h-5" /> Proposta e documentos cadastrados
          com sucesso!
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-slate-300 mb-1">
            Operadora de Saúde *
          </label>
          <select
            name="operator_name"
            value={formData.operator_name}
            onChange={handleInputChange}
            className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white"
          >
            <option value="Hapvida">Hapvida</option>
            <option value="Unimed">Unimed</option>
            <option value="Liv Saúde - Qualicorp">Liv Saúde - Qualicorp</option>
            <option value="Sulamérica - Qualicorp">
              Sulamérica - Qualicorp
            </option>
            <option value="Outra">Outra</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Nome do Cliente / Razão Social *
            </label>
            <input
              type="text"
              name="client_name"
              required
              value={formData.client_name}
              onChange={handleInputChange}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              CPF / CNPJ *
            </label>
            <input
              type="text"
              name="client_cpf_cnpj"
              required
              value={formData.client_cpf_cnpj}
              onChange={handleInputChange}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">
              Telefone / WhatsApp *
            </label>
            <input
              type="text"
              name="client_phone"
              required
              value={formData.client_phone}
              onChange={handleInputChange}
              className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white"
              placeholder="(00) 00000-0000"
            />
          </div>
        </div>

        <div className="border-t border-slate-700 pt-4">
          <h3 className="text-md font-semibold text-slate-300 mb-3">
            Endereço do Cliente
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div>
              <label className="block text-sm text-slate-400 mb-1">CEP</label>
              <input
                type="text"
                name="cep"
                value={formData.cep}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-sm text-slate-400 mb-1">
                Rua / Logradouro
              </label>
              <input
                type="text"
                name="street"
                value={formData.street}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Número
              </label>
              <input
                type="text"
                name="number"
                value={formData.number}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-3">
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Bairro
              </label>
              <input
                type="text"
                name="neighborhood"
                value={formData.neighborhood}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                Cidade
              </label>
              <input
                type="text"
                name="city"
                value={formData.city}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
            <div>
              <label className="block text-sm text-slate-400 mb-1">
                UF / Estado
              </label>
              <input
                type="text"
                name="state"
                value={formData.state}
                onChange={handleInputChange}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2 text-white"
              />
            </div>
          </div>
        </div>

        <div className="border-t border-slate-700 pt-4">
          <h3 className="text-md font-semibold text-slate-300 mb-3 flex items-center gap-2">
            <FileUp className="w-4 h-4" /> Anexo de Documentos (PDF ou Imagens)
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs">
            <div>
              <label className="block text-slate-400 mb-1">
                Identidade (RG/CNH)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDocIdFile(e.target.files[0])}
                className="w-full text-slate-300 bg-slate-700 p-2 rounded-lg border border-slate-600"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">
                Comprovante de Endereço
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDocAddressFile(e.target.files[0])}
                className="w-full text-slate-300 bg-slate-700 p-2 rounded-lg border border-slate-600"
              />
            </div>

            <div>
              <label className="block text-slate-400 mb-1">
                Cartão CNPJ (Se PME)
              </label>
              <input
                type="file"
                accept="image/*,.pdf"
                onChange={(e) => setDocCnpjFile(e.target.files[0])}
                className="w-full text-slate-300 bg-slate-700 p-2 rounded-lg border border-slate-600"
              />
            </div>
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 rounded-lg transition-colors mt-6"
        >
          {loading ? "Enviando Proposta e Arquivos..." : "Enviar Proposta"}
        </button>
      </form>
    </div>
  );
}
