# 🏥 Portal da Corretora - Gestão de Propostas de Planos de Saúde

Sistema completo para cadastro, auditoria e gestão de propostas de planos de saúde, desenvolvido para otimizar o fluxo de trabalho entre corretores e a equipe administrativa.

## 🚀 Funcionalidades

### 👨‍💼 Visão do Corretor

- **Autenticação segura:** Login e cadastro diferenciado por perfil (_Corretor_ e _Admin_).
- **Cadastro inteligente de propostas:**
  - Busca e preenchimento automático de endereço via API do **ViaCEP**.
  - Validação de dados (CPF/CNPJ, Telefone, e-mail).
  - Anexo e upload de documentos (RG, Comprovante de Endereço, Cartão CNPJ) diretamente no **Supabase Storage**.

### 🛠️ Visão do Administrador (Painel de Gestão)

- **Acompanhamento de status:** Alteração do status das propostas em tempo real (`Em Digitação`, `Em Análise`, `Implantada`, `Pendência`, etc.).
- **Auditoria Anti-fraude via WhatsApp:** Botão direto que abre conversa com o cliente no WhatsApp com mensagem de confirmação pré-formatada.
- **Filtros e buscas:** Filtragem rápida por nome do cliente, CPF, corretor responsável ou operadora.
- **Exportação de relatórios:** Geração de planilhas **Excel (.xlsx)** com um clique.

## 🛠️ Tecnologias Utilizadas

- **Frontend:** React, Vite, Tailwind CSS v4, Lucide React (Ícones)
- **Backend & Banco de Dados:** Supabase (PostgreSQL, Authentication, Row Level Security - RLS)
- **Armazenamento de Arquivos:** Supabase Storage
- **Integrações:** API ViaCEP, XLSX (Exportação Excel)

## 🔒 Segurança (RLS - Row Level Security)

O banco de dados utiliza políticas avançadas de RLS no PostgreSQL para garantir que:

- Corretores acessem apenas suas próprias propostas.
- Administradores tenham acesso total a relatórios, alterações de status e auditoria.
