# SmartFinance - Controle Financeiro Pessoal 💰

Um sistema web moderno e responsivo para controle de gastos, receitas e metas financeiras, desenvolvido com Angular, TypeScript e as melhores práticas de desenvolvimento.

## 🎯 Funcionalidades

### 🔐 Autenticação
- Login e logout
- Guard de rotas para proteger páginas
- Usuário mockado para facilitar testes

### 💰 Gerenciamento de Transações
- ✅ CRUD completo (Create, Read, Update, Delete)
- Categorias predefinidas para receitas e despesas
- Filtros por tipo e busca
- Ordenação por data

### 📊 Dashboard Interativo
- Saldo total em tempo real
- Gráficos de gastos por categoria (Doughnut Chart)
- Gráfico de receitas vs despesas (últimos 6 meses)
- Transações recentes
- Seletor de mês
- Cards com resumo financeiro

### 🎯 Metas Financeiras
- Criar e gerenciar metas
- Acompanhar progresso com barra dinâmica
- Prioridades (Baixa, Média, Alta)
- Adicionar valores incrementalmente
- Contador de dias até o deadline

### 🎨 Interface Responsiva
- Design mobile-first
- Tema claro/escuro com alternância
- Componentes modernos e intuitivos
- Responsivo para todos os tamanhos de tela

## 🧩 Tecnologias

- **Angular 18+** - Framework frontend moderno
- **TypeScript** - Tipagem estática e segurança
- **RxJS** - Programação reativa
- **Chart.js & ng2-charts** - Gráficos interativos
- **Bootstrap & SCSS** - Estilização responsiva
- **LocalStorage** - Persistência de dados
- **Git & GitHub** - Controle de versão

## 📦 Instalação

### Pré-requisitos
- Node.js 18+
- npm ou yarn

### Passos

1. **Clone o repositório**
```bash
git clone https://github.com/seu-usuario/smartfinance.git
cd smartfinance
```

2. **Instale as dependências**
```bash
npm install
```

3. **Execute o servidor de desenvolvimento**
```bash
ng serve
```

4. **Acesse a aplicação**
Abra seu navegador e vá para `http://localhost:4200`

## 🚀 Como Usar

### Login
- Email: qualquer email válido
- Senha: qualquer senha (mínimo 6 caracteres)

### Dashboard
- Visualize seu saldo total, receitas e despesas
- Acompanhe gráficos de gastos por categoria
- Veja o histórico de transações recentes
- Monitore suas metas financeiras

### Transações
1. Clique em "+ Nova Transação"
2. Selecione o tipo (Receita ou Despesa)
3. Informe o valor, categoria, descrição e data
4. Clique em "Adicionar"
5. Edite ou delete conforme necessário

### Metas
1. Clique em "+ Nova Meta"
2. Defina nome, valor alvo, categoria, data e prioridade
3. Acompanhe o progresso adicionando valores
4. Veja quantos dias faltam para atingir a meta

## 📁 Estrutura do Projeto

```
src/
├── app/
│   ├── core/
│   │   ├── services/
│   │   │   ├── auth.service.ts
│   │   │   ├── transaction.service.ts
│   │   │   ├── goal.service.ts
│   │   │   └── theme.service.ts
│   │   └── guards/
│   │       └── auth.guard.ts
│   ├── features/
│   │   ├── auth/
│   │   │   └── login/
│   │   ├── dashboard/
│   │   ├── transactions/
│   │   └── goals/
│   ├── shared/
│   │   ├── components/
│   │   │   └── header/
│   │   ├── models/
│   │   │   ├── user.model.ts
│   │   │   ├── transaction.model.ts
│   │   │   └── goal.model.ts
│   │   └── utils/
│   ├── app.routes.ts
│   ├── app.config.ts
│   ├── app.ts
│   └── app.scss
```

## 🎨 Tema Dark/Light

Clique no ícone ☀️/🌙 no header para alternar entre tema claro e escuro. A preferência é salva no LocalStorage.

## 💾 Armazenamento de Dados

Os dados são armazenados no **LocalStorage** do navegador:
- `smartfinance_token` - Token de autenticação
- `smartfinance_user` - Dados do usuário
- `transactions_[userId]` - Lista de transações
- `goals_[userId]` - Lista de metas
- `smartfinance_theme` - Tema preferido

## 🚀 Development server

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`.

## 🛠️ Building

To build the project run:

```bash
ng build
```

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
