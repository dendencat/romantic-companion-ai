# Romantic Companion AI - Architecture

## System Overview

```mermaid
graph TB
    subgraph "Frontend Layer"
        UI[React UI]
        WS[WebSocket Client]
        VC[Voice Components]
    end
    
    subgraph "API Gateway"
        NGINX[Nginx Reverse Proxy]
        MW[Middleware Stack]
    end
    
    subgraph "Application Layer"
        API[FastAPI Server]
        AUTH[Authentication Service]
        WSM[WebSocket Manager]
        
        subgraph "Core Services"
            CONV[Conversation Engine]
            RESP[Response Generator]
            MEM[Memory System]
            EMOT[Emotional Intelligence]
        end
        
        subgraph "Romantic Features"
            GIFT[Gift Suggestions]
            CONF[Conflict Resolution]
            INTER[Interaction Modules]
            DATE[Date Management]
        end
        
        subgraph "Advanced Features"
            VOICE[Voice Processing]
            ANAL[Analytics Engine]
            PERF[Performance Optimizer]
            ADAPT[Adaptive Learning]
        end
    end
    
    subgraph "Data Layer"
        PG[(PostgreSQL)]
        REDIS[(Redis Cache)]
        MONGO[(MongoDB Analytics)]
        RABBIT[RabbitMQ]
    end
    
    UI --> NGINX
    WS --> NGINX
    VC --> NGINX
    NGINX --> MW
    MW --> API
    API --> AUTH
    API --> WSM
    API --> CONV
    CONV --> RESP
    CONV --> MEM
    CONV --> EMOT
    RESP --> GIFT
    RESP --> CONF
    RESP --> INTER
    RESP --> DATE
    API --> VOICE
    API --> ANAL
    API --> PERF
    API --> ADAPT
    AUTH --> PG
    MEM --> PG
    MEM --> REDIS
    ANAL --> MONGO
    API --> RABBIT
```

## Directory Structure

```mermaid
graph TD
    ROOT[romantic-companion-ai/]
    
    ROOT --> API_DIR[api/]
    API_DIR --> ROUTES[routes/]
    API_DIR --> MODELS[models/]
    API_DIR --> MW_FILE[middleware.py]
    API_DIR --> MAIN[main.py]
    API_DIR --> WS_FILE[websocket.py]
    
    ROOT --> SRC[src/]
    SRC --> CORE[core/]
    CORE --> RESP_GEN[response_generator.py]
    CORE --> MEM_SYS[memory_system.py]
    CORE --> EMOT_INT[emotional_intelligence.py]
    CORE --> PERS[personality_system.py]
    
    SRC --> ROM[romantic/]
    ROM --> GIFT_SUG[gift_suggestion.py]
    ROM --> CONF_RES[conflict_resolution.py]
    ROM --> INT_MOD[interaction_modules.py]
    ROM --> DATE_MEM[date_memory.py]
    
    SRC --> ADV[advanced/]
    ADV --> VOICE_PROC[voice_processing.py]
    ADV --> ANALYTICS[analytics.py]
    ADV --> PERF_OPT[performance_optimizer.py]
    ADV --> ADAPT_LEARN[adaptive_learning.py]
    
    ROOT --> AUTH_DIR[auth/]
    AUTH_DIR --> AUTH_FILE[authentication.py]
    AUTH_DIR --> PERM[permissions.py]
    
    ROOT --> DB[database/]
    DB --> CONN[connection.py]
    DB --> MODELS_DB[models.py]
    DB --> MIGRATIONS[migrations/]
    
    ROOT --> FRONT[frontend/]
    FRONT --> PUBLIC[public/]
    FRONT --> SRC_FRONT[src/]
    SRC_FRONT --> COMP[components/]
    SRC_FRONT --> SERVICES[services/]
    SRC_FRONT --> STORE[store/]
    
    ROOT --> TESTS[tests/]
    TESTS --> UNIT[unit/]
    TESTS --> INTEGRATION[integration/]
    TESTS --> E2E[e2e/]
    TESTS --> PERF_TEST[performance/]
    
    ROOT --> CONFIG[config files]
    CONFIG --> ENV[.env files]
    CONFIG --> DOCKER[docker-compose.yml]
    CONFIG --> REQ[requirements.txt]
    CONFIG --> PACK[package.json]
```

## Component Architecture

### Core Components

```mermaid
classDiagram
    class EmotionalIntelligence {
        +EmotionalState current_state
        +EmotionalMemory memory
        +process_interaction()
        +update_emotional_state()
        +generate_emotional_response()
    }
    
    class PersonalitySystem {
        +PersonalityTraits traits
        +PersonalityEvolution evolution
        +adapt_personality()
        +get_response_style()
    }
    
    class MemorySystem {
        +WorkingMemory working
        +EpisodicMemory episodic
        +SemanticMemory semantic
        +store_interaction()
        +recall_memory()
        +consolidate_memories()
    }
    
    class ResponseGenerator {
        +TemplateEngine templates
        +ContextAnalyzer context
        +generate_response()
        +apply_personality()
        +add_emotional_tone()
    }
    
    class ConversationEngine {
        +SessionManager sessions
        +TopicTracker topics
        +process_message()
        +maintain_context()
        +manage_flow()
    }
    
    ConversationEngine --> ResponseGenerator
    ConversationEngine --> MemorySystem
    ResponseGenerator --> EmotionalIntelligence
    ResponseGenerator --> PersonalitySystem
    EmotionalIntelligence --> MemorySystem
    PersonalitySystem --> MemorySystem
```

### Data Flow

```mermaid
sequenceDiagram
    participant User
    participant Frontend
    participant API
    participant Auth
    participant Core
    participant Memory
    participant Database
    
    User->>Frontend: Send Message
    Frontend->>API: POST /api/conversations/messages
    API->>Auth: Validate Token
    Auth-->>API: User Context
    API->>Core: Process Message
    Core->>Memory: Retrieve Context
    Memory->>Database: Query History
    Database-->>Memory: User Data
    Memory-->>Core: Contextual Data
    Core->>Core: Generate Response
    Core->>Memory: Update Memory
    Memory->>Database: Save Interaction
    Core-->>API: Response
    API-->>Frontend: JSON Response
    Frontend-->>User: Display Message
```

### Authentication Flow

```mermaid
stateDiagram-v2
    [*] --> Anonymous
    Anonymous --> Registering: Register
    Anonymous --> LoggingIn: Login
    
    Registering --> EmailVerification: Success
    EmailVerification --> Authenticated: Verify
    
    LoggingIn --> Authenticated: Valid Credentials
    LoggingIn --> LockedOut: Too Many Attempts
    
    Authenticated --> Active: Token Valid
    Active --> Refreshing: Token Expiring
    Refreshing --> Active: New Token
    
    Active --> LoggedOut: Logout
    LoggedOut --> [*]
    
    LockedOut --> Anonymous: Timeout
```

## Database Schema

```mermaid
erDiagram
    UserProfile ||--|| UserPreferences : has
    UserProfile ||--|| RelationshipAffinity : has
    UserProfile ||--o{ Conversation : has
    UserProfile ||--o{ SessionToken : has
    UserProfile ||--o{ UserAuditLog : generates
    
    Conversation ||--o{ Message : contains
    Conversation ||--|| ConversationState : has
    
    Message ||--o{ MessageReaction : has
    Message ||--o{ MessageAttachment : has
    
    UserProfile {
        uuid id PK
        string username UK
        string email UK
        string password_hash
        string full_name
        boolean is_active
        boolean is_verified
        datetime created_at
        datetime last_login
    }
    
    UserPreferences {
        uuid id PK
        uuid user_id FK
        json theme_preferences
        json notification_settings
        json privacy_settings
        string language
        string timezone
    }
    
    RelationshipAffinity {
        uuid id PK
        uuid user_id FK
        float emotional_connection
        float trust_level
        float intimacy
        float compatibility
        json relationship_state
        datetime last_updated
    }
    
    Conversation {
        uuid id PK
        uuid user_id FK
        string title
        json metadata
        datetime created_at
        datetime last_message_at
    }
    
    Message {
        uuid id PK
        uuid conversation_id FK
        string sender_type
        text content
        json attachments
        json emotional_context
        datetime created_at
    }
```

## Deployment Architecture

```mermaid
graph TB
    subgraph "Production Environment"
        LB[Load Balancer]
        
        subgraph "Web Tier"
            WEB1[Nginx 1]
            WEB2[Nginx 2]
        end
        
        subgraph "Application Tier"
            APP1[FastAPI Instance 1]
            APP2[FastAPI Instance 2]
            APP3[FastAPI Instance 3]
        end
        
        subgraph "Cache Tier"
            REDIS1[Redis Primary]
            REDIS2[Redis Replica]
        end
        
        subgraph "Database Tier"
            PG1[(PostgreSQL Primary)]
            PG2[(PostgreSQL Replica)]
            MONGO1[(MongoDB Primary)]
            MONGO2[(MongoDB Secondary)]
        end
        
        subgraph "Message Queue"
            RMQ[RabbitMQ Cluster]
        end
    end
    
    LB --> WEB1
    LB --> WEB2
    WEB1 --> APP1
    WEB1 --> APP2
    WEB2 --> APP2
    WEB2 --> APP3
    APP1 --> REDIS1
    APP2 --> REDIS1
    APP3 --> REDIS1
    REDIS1 --> REDIS2
    APP1 --> PG1
    APP2 --> PG1
    APP3 --> PG1
    PG1 --> PG2
    APP1 --> MONGO1
    MONGO1 --> MONGO2
    APP1 --> RMQ
    APP2 --> RMQ
    APP3 --> RMQ
```

## Security Architecture

```mermaid
graph TB
    subgraph "Security Layers"
        subgraph "Network Security"
            FW[Firewall]
            WAF[Web Application Firewall]
            DDOS[DDoS Protection]
        end
        
        subgraph "Application Security"
            AUTH_MW[Authentication Middleware]
            RATE[Rate Limiting]
            CORS[CORS Policy]
            CSP[Content Security Policy]
        end
        
        subgraph "Data Security"
            ENC_TRANS[Encryption in Transit]
            ENC_REST[Encryption at Rest]
            FIELD_ENC[Field-level Encryption]
            BACKUP_ENC[Backup Encryption]
        end
        
        subgraph "Access Control"
            RBAC[Role-Based Access]
            MFA[Multi-Factor Auth]
            SESSION[Session Management]
            TOKEN[Token Management]
        end
        
        subgraph "Monitoring"
            SIEM[Security Monitoring]
            AUDIT[Audit Logging]
            INTRUSION[Intrusion Detection]
            VULN_SCAN[Vulnerability Scanning]
        end
    end
    
    FW --> WAF
    WAF --> DDOS
    DDOS --> AUTH_MW
    AUTH_MW --> RATE
    RATE --> CORS
    CORS --> CSP
    CSP --> ENC_TRANS
    ENC_TRANS --> ENC_REST
    RBAC --> MFA
    MFA --> SESSION
    SESSION --> TOKEN
    SIEM --> AUDIT
    AUDIT --> INTRUSION
    INTRUSION --> VULN_SCAN
```

## Technology Stack

### Backend
- **Framework**: FastAPI (Python 3.12)
- **Authentication**: JWT with refresh tokens
- **ORM**: SQLAlchemy
- **Task Queue**: Celery with RabbitMQ
- **Caching**: Redis
- **WebSocket**: FastAPI WebSocket support

### Frontend
- **Framework**: React 18 with TypeScript
- **State Management**: Redux Toolkit
- **Styling**: Tailwind CSS
- **Build Tool**: Vite
- **Testing**: Jest + React Testing Library

### Databases
- **Primary**: PostgreSQL 15 (relational data)
- **Cache**: Redis 7 (session & cache)
- **Analytics**: MongoDB 6 (event data)
- **Message Queue**: RabbitMQ 3.12

### Infrastructure
- **Container**: Docker & Docker Compose
- **Reverse Proxy**: Nginx
- **Monitoring**: Prometheus + Grafana
- **Logging**: ELK Stack (Elasticsearch, Logstash, Kibana)
- **CI/CD**: GitHub Actions

### AI/ML Components
- **NLP**: Hugging Face Transformers
- **Speech Recognition**: Web Speech API
- **Text-to-Speech**: Web Speech Synthesis
- **Embeddings**: Sentence Transformers

## Performance Considerations

```mermaid
graph LR
    subgraph "Optimization Strategies"
        CACHE[Response Caching]
        POOL[Connection Pooling]
        ASYNC[Async Processing]
        CDN[Static Asset CDN]
        COMPRESS[Response Compression]
        LAZY[Lazy Loading]
        INDEX[Database Indexing]
        PART[Table Partitioning]
    end
    
    CACHE --> POOL
    POOL --> ASYNC
    ASYNC --> CDN
    CDN --> COMPRESS
    COMPRESS --> LAZY
    LAZY --> INDEX
    INDEX --> PART
```

## Scalability Design

1. **Horizontal Scaling**: Stateless API servers behind load balancer
2. **Database Scaling**: Read replicas and sharding strategy
3. **Cache Strategy**: Multi-tier caching (Redis + application cache)
4. **Async Processing**: Background jobs for heavy operations
5. **Message Queue**: Decoupled components via RabbitMQ
6. **CDN Integration**: Static assets and API response caching
7. **Auto-scaling**: Container orchestration with health checks

## Development Workflow

```mermaid
gitGraph
    commit id: "Initial Setup"
    branch develop
    checkout develop
    commit id: "Core Features"
    branch feature/auth
    checkout feature/auth
    commit id: "Authentication"
    checkout develop
    merge feature/auth
    branch feature/chat
    checkout feature/chat
    commit id: "Chat Engine"
    checkout develop
    merge feature/chat
    branch feature/voice
    checkout feature/voice
    commit id: "Voice Support"
    checkout develop
    merge feature/voice
    checkout main
    merge develop
    commit id: "Release" tag: "v1.0.0"
```