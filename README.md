# VendaMais POS

Sistema web de gestão e Ponto de Venda (PDV) para pequenos comércios, construído com React e Firebase.

## Funcionalidades
- **Login:** Autenticação via Google.
- **Estoque:** Cadastro, edição e controle de níveis de estoque.
- **PDV:** Venda rápida com busca por nome ou código de barras.
- **Relatórios:** Vendas do dia, totais e produtos mais vendidos.
- **PWA:** Preparado para instalação como aplicativo no Windows/Mobile.

## Tecnologias
- **Frontend:** React + Tailwind CSS + Lucide Icons.
- **Backend:** Firebase (Auth & Firestore).
- **Charts:** Recharts para visualização de dados.
- **Animações:** Framer Motion (Motion/React).

## Como rodar o projeto
1. O projeto já está configurado para o ambiente de demonstração.
2. Para rodar localmente (após exportação):
   - Instale as dependências: `npm install`
   - Inicie o servidor de desenvolvimento: `npm run dev`
   - Acesse `http://localhost:3000`

## Estrutura de Pastas
- `/src/lib`: Configuração e integração com Firebase.
- `/src/contexts`: Gerenciamento de estado de autenticação.
- `/src/pages`: Telas principais (PDV, Estoque, Relatórios, etc).
- `/src/components`: Componentes reutilizáveis (Layout, etc).
- `/public`: Ativos estáticos e manifesto PWA.

## Regras de Segurança
O sistema utiliza regras rígidas no Firestore para garantir que:
- Apenas usuários autenticados possam registrar vendas.
- O estoque seja validado e apenas administradores possam realizar certas alterações.
- Vendas sejam imutáveis após registradas.
