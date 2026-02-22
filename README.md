# Sistema Policial de Detecção de Falhas Operacionais

Sistema profissional para uso interno da Polícia com foco em detecção, análise e visualização de falhas operacionais, conflitos de dados e incoerências em processos internos.

## 🏗️ Arquitetura

Sistema construído seguindo **Clean Architecture**, **Domain-Driven Design (DDD)** e **CQRS** com separação total de responsabilidades em 4 camadas:

### Camadas

1. **Domain Layer** (`lib/domain/`)
   - Entidades de negócio (types.ts)
   - Value Objects imutáveis (value-objects.ts)
   - Interfaces de repositórios (repositories.ts)
   - Lógica de negócio pura sem dependências externas

2. **Application Layer** (`lib/application/`)
   - Use Cases (use-cases.ts)
   - DTOs para input/output (dtos.ts)
   - Orquestração de lógica de negócio
   - CQRS: Commands e Queries separados

3. **Infrastructure Layer** (`lib/infrastructure/`)
   - Implementação de repositórios com Supabase
   - Padrões de resiliência (Circuit Breaker, Retry Policy)
   - Dependency Injection Container
   - Acesso a banco de dados

4. **Presentation Layer** (`app/`, `components/`)
   - Server Actions (app/actions/)
   - Páginas Next.js 16
   - Componentes React com shadcn/ui
   - Interface do usuário

### Design Patterns Implementados

- ✅ **Repository Pattern**: Abstração de acesso a dados
- ✅ **Factory Pattern**: DI Container para criação de instâncias
- ✅ **Strategy Pattern**: Diferentes estratégias de fallback
- ✅ **Observer Pattern**: Notificações em tempo real
- ✅ **Circuit Breaker**: Prevenção de falhas em cascata
- ✅ **Command Pattern**: Use Cases como comandos
- ✅ **CQRS**: Separação de Commands e Queries
- ✅ **Unit of Work**: Transações coordenadas

## 🔐 Segurança

- **Supabase Auth**: JWT + Sessions seguras
- **Row Level Security (RLS)**: Políticas no banco para cada tabela
- **RBAC**: 4 roles (admin, operator, analyst, viewer)
- **Audit Logs**: Rastreamento imutável de todas as ações
- **Proteção CSRF/XSS**: Input validation em todas as camadas
- **SQL Injection**: Queries parametrizadas

## 🚀 Funcionalidades

### Dashboard Principal
- ✅ Estatísticas em tempo real
- ✅ Gráficos de tendências (30 dias)
- ✅ Breakdown por severidade
- ✅ Lista de falhas críticas abertas
- ✅ Métricas de performance

### Módulos CRUD
- ✅ **Falhas Operacionais**: Detecção e gerenciamento
- ✅ **Conflitos de Dados**: Rastreamento de inconsistências
- ✅ **Incoerências de Processos**: Análise de desvios
- ✅ **Interrupções de Serviço**: Monitoramento de downtime

### Recursos Avançados
- ✅ Filtros e busca avançada
- ✅ Notificações em tempo real (WebSocket)
- ✅ Audit log completo
- ✅ Exportação de relatórios
- ✅ Gerenciamento de usuários (admin)

## 🛡️ Resiliência

Sistema extremamente estável com padrões de resiliência implementados:

### Circuit Breaker
```typescript
- Threshold: 5 falhas consecutivas
- Timeout: 10 segundos por operação
- Reset: 60 segundos após abertura
- Estados: CLOSED → OPEN → HALF_OPEN
```

### Retry Policy
```typescript
- Max attempts: 3
- Initial delay: 1s
- Backoff multiplier: 2x
- Max delay: 10s
```

### Graceful Degradation
- Fallbacks para todas as operações críticas
- Cache de dados quando possível
- UI nunca quebra, apenas degrada com avisos
- Error boundaries globais

## 📊 Banco de Dados

### Tabelas (PostgreSQL via Supabase)

1. **profiles**: Perfis de usuários com RBAC
2. **failures**: Falhas operacionais
3. **conflicts**: Conflitos de dados
4. **inconsistencies**: Incoerências de processos
5. **interruptions**: Interrupções de serviço
6. **notifications**: Notificações em tempo real
7. **audit_logs**: Logs imutáveis de auditoria
8. **Views materializadas**: Estatísticas pré-calculadas

### RLS Policies
Todas as tabelas possuem políticas RLS baseadas em roles:
- `admin`: CRUD completo + gerenciamento
- `operator`: Create, Read, Update
- `analyst`: Read, Update
- `viewer`: Read only

## 🚦 Getting Started

### 1. Configurar Supabase
Os scripts SQL já foram executados no Supabase:
- ✅ Tabelas criadas
- ✅ RLS habilitado
- ✅ Triggers configurados
- ✅ Views materializadas

### 2. Variáveis de Ambiente
As variáveis do Supabase já estão configuradas automaticamente.

### 3. Instalar Dependências
```bash
pnpm install
```

### 4. Executar Desenvolvimento
```bash
pnpm dev
```

### 5. Acessar Sistema
- Abra: http://localhost:3000
- Redirecionamento automático para `/auth/login`
- Crie uma conta em "Solicitar Cadastro"

## 👥 Roles e Permissões

| Role     | Criar | Ler | Atualizar | Deletar | Admin |
|----------|-------|-----|-----------|---------|-------|
| admin    | ✅     | ✅   | ✅         | ✅       | ✅     |
| operator | ✅     | ✅   | ✅         | ❌       | ❌     |
| analyst  | ❌     | ✅   | ✅         | ❌       | ❌     |
| viewer   | ❌     | ✅   | ❌         | ❌       | ❌     |

## 📁 Estrutura de Pastas

```
├── app/
│   ├── actions/           # Server Actions
│   ├── auth/              # Páginas de autenticação
│   └── dashboard/         # Páginas do dashboard
├── components/
│   ├── dashboard/         # Componentes do dashboard
│   ├── forms/             # Formulários CRUD
│   └── ui/                # shadcn/ui components
├── lib/
│   ├── domain/            # Domain Layer (DDD)
│   ├── application/       # Application Layer (Use Cases)
│   ├── infrastructure/    # Infrastructure Layer (Repos)
│   └── supabase/          # Supabase clients
└── scripts/               # SQL migrations
```

## 🔄 Real-time

O sistema suporta notificações em tempo real via Supabase Realtime:

```typescript
// Subscrições ativas em:
- failures (críticas)
- interruptions (ativas)
- notifications (usuário logado)
```

## 📈 Performance

- **Queries otimizadas**: Índices em todas as FK
- **Views materializadas**: Stats pré-calculadas
- **Caching**: Fallbacks com cache em memória
- **Lazy loading**: Componentes carregados sob demanda
- **Code splitting**: Automatic com Next.js 16

## 🧪 Qualidade de Código

- ✅ TypeScript strict mode
- ✅ Clean Architecture
- ✅ DDD principles
- ✅ SOLID principles
- ✅ Design patterns
- ✅ Error boundaries
- ✅ Type safety
- ✅ No any types

## 📝 Logs e Auditoria

Todo evento crítico é registrado em `audit_logs`:
- CREATE, UPDATE, DELETE operations
- User ID, timestamp, IP
- Old data vs New data (JSON diff)
- Logs são **imutáveis** (insert-only)

## 🎨 UI/UX

- **shadcn/ui**: Componentes profissionais
- **Tailwind CSS v4**: Estilização moderna
- **Recharts**: Gráficos interativos
- **date-fns**: Formatação de datas em PT-BR
- **Lucide Icons**: Ícones consistentes
- **Responsive**: Mobile-first design

## 🔮 Próximos Passos

- [ ] Adicionar testes unitários (Jest)
- [ ] Implementar testes E2E (Playwright)
- [ ] Adicionar exportação PDF de relatórios
- [ ] Implementar webhooks para integrações
- [ ] Dashboard de analytics avançado
- [ ] Sistema de alertas configuráveis
- [ ] API REST para integrações externas
- [ ] Mobile app (React Native)

## 📞 Suporte

Para questões técnicas ou problemas no sistema, entre em contato com a equipe de TI.

---

**Desenvolvido com Next.js 16, Supabase, TypeScript e Clean Architecture**
