import React, { useState } from "react";
import { supabase } from "../lib/supabase";
import { Shield, Lock, Mail } from "lucide-react";

export function Login({ onLoginSuccess }) {
  const [isRegistering, setIsRegistering] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [name, setName] = useState("");
  const [role, setRole] = useState("corretor");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      if (isRegistering) {
        // 1. Criar usuário no Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp(
          {
            email,
            password,
          },
        );
        if (authError) throw authError;

        // 2. Inserir perfil na tabela 'profiles'
        if (authData.user) {
          const { error: profileError } = await supabase
            .from("profiles")
            .upsert([
              {
                id: authData.user.id,
                name,
                role,
              },
            ]);

          if (profileError) throw profileError;
        }

        alert("Conta criada com sucesso!");
        onLoginSuccess();
      } else {
        // Autenticar usuário
        const { error: loginError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (loginError) throw loginError;
        onLoginSuccess();
      }
    } catch (err) {
      console.error("Erro de autenticação:", err);
      setError(
        err.message || "Erro no servidor. Verifique a URL e credenciais.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <div className="bg-slate-800 p-8 rounded-xl shadow-2xl w-full max-w-md border border-slate-700 text-left">
        <div className="flex flex-col items-center mb-6 text-center">
          <div className="bg-blue-600 p-3 rounded-full mb-3">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white">Portal da Corretora</h1>
          <p className="text-slate-400 text-sm">
            {isRegistering
              ? "Criar nova conta de acesso"
              : "Entre com suas credenciais"}
          </p>
        </div>

        {error && (
          <div className="bg-red-500/10 border border-red-500/50 text-red-400 p-3 rounded-lg text-sm mb-4">
            {error}
          </div>
        )}

        <form onSubmit={handleAuth} className="space-y-4">
          {isRegistering && (
            <>
              <div>
                <label className="block text-sm text-slate-300 mb-1">
                  Nome Completo
                </label>
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500"
                  placeholder="Seu nome"
                />
              </div>

              <div>
                <label className="block text-sm text-slate-300 mb-1">
                  Perfil de Acesso
                </label>
                <select
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  className="w-full bg-slate-700 border border-slate-600 rounded-lg p-2.5 text-white focus:outline-none focus:border-blue-500"
                >
                  <option value="corretor">Corretor / Vendedor</option>
                  <option value="admin">Administrador / Gestor</option>
                </select>
              </div>
            </>
          )}

          <div>
            <label className="block text-sm text-slate-300 mb-1">E-mail</label>
            <div className="relative">
              <Mail className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 p-2.5 text-white focus:outline-none focus:border-blue-500"
                placeholder="seu@email.com"
              />
            </div>
          </div>

          <div>
            <label className="block text-sm text-slate-300 mb-1">Senha</label>
            <div className="relative">
              <Lock className="w-5 h-5 text-slate-400 absolute left-3 top-3" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full bg-slate-700 border border-slate-600 rounded-lg pl-10 p-2.5 text-white focus:outline-none focus:border-blue-500"
                placeholder="••••••••"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            {loading
              ? "Processando..."
              : isRegistering
                ? "Cadastrar Conta"
                : "Entrar no Sistema"}
          </button>
        </form>

        <div className="mt-6 text-center">
          <button
            type="button"
            onClick={() => setIsRegistering(!isRegistering)}
            className="text-sm text-blue-400 hover:underline"
          >
            {isRegistering
              ? "Já tem uma conta? Faça Login"
              : "Não tem conta? Cadastre-se"}
          </button>
        </div>
      </div>
    </div>
  );
}
