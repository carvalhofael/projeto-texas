import React, { useState, useEffect } from "react";
import { supabase } from "./lib/supabase";
import { Login } from "./components/Login";
import { ProposalForm } from "./components/ProposalForm";
import { AdminDashboard } from "./components/AdminDashboard";

export default function App() {
  const [session, setSession] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else setLoading(false);
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session) fetchProfile(session.user.id);
      else {
        setUserProfile(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchProfile = async (userId) => {
    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("*")
        .eq("id", userId)
        .single();

      if (error) throw error;
      setUserProfile(data);
    } catch (err) {
      console.error("Erro ao buscar perfil:", err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => supabase.auth.signOut();

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center text-white font-medium">
        Carregando Portal da Corretora...
      </div>
    );
  }

  if (!session) {
    return <Login onLoginSuccess={() => {}} />;
  }

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 md:p-6 max-w-7xl mx-auto">
      {/* Header do Sistema */}
      <header className="flex justify-between items-center mb-6 bg-slate-800 p-4 rounded-xl border border-slate-700 shadow-md">
        <div>
          <h1 className="text-xl font-bold">Portal da Corretora</h1>
          <p className="text-xs text-slate-400">
            Usuário:{" "}
            <span className="text-blue-400 font-medium">
              {userProfile?.name}
            </span>{" "}
            | Perfil:{" "}
            <span className="uppercase font-semibold text-emerald-400">
              {userProfile?.role}
            </span>
          </p>
        </div>
        <button
          onClick={handleLogout}
          className="bg-red-600/80 hover:bg-red-600 px-4 py-2 rounded-lg text-xs font-semibold transition-colors"
        >
          Sair
        </button>
      </header>

      {/* Exibição condicional pelo Perfil do Usuário */}
      <main>
        {userProfile?.role === "admin" ? (
          <AdminDashboard />
        ) : (
          <ProposalForm userId={session.user.id} />
        )}
      </main>
    </div>
  );
}
