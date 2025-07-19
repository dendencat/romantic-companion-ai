// Memory System Types for Frontend

export type MemoryType = 'working' | 'episodic' | 'semantic';

export type ImportanceLevel = 'critical' | 'high' | 'medium' | 'low';

export interface BaseMemory {
  id: string;
  content: string;
  timestamp: string; // ISO string
  importance: ImportanceLevel;
  accessCount: number;
  lastAccessed?: string; // ISO string
  tags: string[];
  emotionalContext?: string;
  confidence: number; // 0.0 to 1.0
}

export interface WorkingMemory extends BaseMemory {
  conversationId: string;
  speaker: 'user' | 'ai';
  responseGenerated: boolean;
  contextWindow: number;
}

export interface EpisodicMemory extends BaseMemory {
  eventType: string;
  participants: string[];
  location?: string;
  duration?: number; // in minutes
  outcome?: string;
  relatedMemories: string[];
}

export interface SemanticMemory extends BaseMemory {
  category: string;
  subcategory?: string;
  relationships: Record<string, string>;
  evidenceCount: number;
  conflictingEvidence: number;
}

export interface MemorySearchResult {
  memory: BaseMemory;
  score: number;
  relevance: string;
}

export interface MemoryStats {
  totalMemories: number;
  workingMemorySize: number;
  episodicMemorySize: number;
  semanticMemorySize: number;
  averageImportance: number;
  memoryDensity: number; // memories per day
}

export interface MemoryFilter {
  type?: MemoryType[];
  importance?: ImportanceLevel[];
  tags?: string[];
  dateRange?: {
    start: string;
    end: string;
  };
  participants?: string[];
  eventTypes?: string[];
  categories?: string[];
  emotionalContext?: string[];
}

export interface MemoryTimeline {
  date: string;
  memories: (EpisodicMemory | SemanticMemory)[];
  milestones: RelationshipMilestone[];
}

export interface RelationshipMilestone {
  id: string;
  type: MilestoneType;
  title: string;
  description: string;
  timestamp: string;
  significance: 'major' | 'minor';
  relatedMemories: string[];
  emotionalTone: 'positive' | 'neutral' | 'negative';
  achievement?: string;
  celebration?: boolean;
}

export type MilestoneType = 
  | 'first_conversation'
  | 'first_week'
  | 'first_month'
  | 'deep_conversation'
  | 'conflict_resolution'
  | 'personal_sharing'
  | 'favorite_activity'
  | 'emotional_support'
  | 'anniversary'
  | 'growth_moment'
  | 'special_event'
  | 'custom';

export interface MemoryCollection {
  id: string;
  name: string;
  description: string;
  memories: string[];
  createdAt: string;
  updatedAt: string;
  color: string;
  emoji: string;
  isPrivate: boolean;
}

export interface MemoryExport {
  format: 'json' | 'pdf' | 'timeline';
  memories: BaseMemory[];
  dateRange: {
    start: string;
    end: string;
  };
  includeMetadata: boolean;
  includeEmotions: boolean;
  groupBy: 'date' | 'type' | 'importance' | 'none';
}

export interface MemoryVisualization {
  type: 'timeline' | 'calendar' | 'graph' | 'stats';
  data: any;
  filters: MemoryFilter;
  grouping: 'daily' | 'weekly' | 'monthly' | 'yearly';
}

export interface MemoryConnection {
  fromMemoryId: string;
  toMemoryId: string;
  connectionType: 'similarity' | 'sequence' | 'reference' | 'theme';
  strength: number; // 0.0 to 1.0
  description?: string;
}

export interface MemoryInsight {
  id: string;
  type: 'pattern' | 'trend' | 'anomaly' | 'milestone';
  title: string;
  description: string;
  confidence: number;
  relatedMemories: string[];
  visualization?: MemoryVisualization;
}

// API Response Types
export interface MemoryApiResponse {
  success: boolean;
  data?: any;
  message?: string;
  pagination?: {
    page: number;
    totalPages: number;
    totalItems: number;
    itemsPerPage: number;
  };
}

export interface MemorySearchResponse extends MemoryApiResponse {
  data: {
    results: MemorySearchResult[];
    totalResults: number;
    searchTime: number;
    suggestions?: string[];
  };
}

export interface MemoryTimelineResponse extends MemoryApiResponse {
  data: {
    timeline: MemoryTimeline[];
    milestones: RelationshipMilestone[];
    stats: MemoryStats;
  };
}

// UI State Types
export interface MemoryUIState {
  selectedMemory?: BaseMemory;
  activeFilter: MemoryFilter;
  viewMode: 'timeline' | 'calendar' | 'list' | 'graph';
  searchQuery: string;
  isLoading: boolean;
  error?: string;
  selectedDateRange: {
    start: string;
    end: string;
  };
  expandedMemories: Set<string>;
  selectedCollection?: string;
}

export interface MemoryFormData {
  content: string;
  type: MemoryType;
  importance: ImportanceLevel;
  tags: string[];
  eventType?: string;
  participants?: string[];
  location?: string;
  category?: string;
  subcategory?: string;
  emotionalContext?: string;
  relatedMemories?: string[];
}

// Component Props Types
export interface MemoryTimelineProps {
  memories: (EpisodicMemory | SemanticMemory)[];
  milestones: RelationshipMilestone[];
  onMemorySelect: (memory: BaseMemory) => void;
  onMilestoneSelect: (milestone: RelationshipMilestone) => void;
  filter: MemoryFilter;
  groupBy: 'daily' | 'weekly' | 'monthly';
  showMilestones: boolean;
  interactive: boolean;
}

export interface MemoryCardProps {
  memory: BaseMemory;
  type: MemoryType;
  onClick?: () => void;
  onEdit?: () => void;
  onDelete?: () => void;
  showActions?: boolean;
  highlighted?: boolean;
  compact?: boolean;
}

export interface MemoryDetailsProps {
  memory: BaseMemory;
  type: MemoryType;
  onEdit: () => void;
  onDelete: () => void;
  onClose: () => void;
  relatedMemories: BaseMemory[];
  insights: MemoryInsight[];
}

export interface MemorySearchProps {
  onSearch: (query: string, filters: MemoryFilter) => void;
  filters: MemoryFilter;
  onFilterChange: (filters: MemoryFilter) => void;
  suggestions: string[];
  isLoading: boolean;
  placeholder?: string;
}

export interface MilestoneCardProps {
  milestone: RelationshipMilestone;
  onClick?: () => void;
  showRelatedMemories?: boolean;
  compact?: boolean;
}

export interface MemoryCollectionProps {
  collection: MemoryCollection;
  memories: BaseMemory[];
  onAddMemory: (memoryId: string) => void;
  onRemoveMemory: (memoryId: string) => void;
  onEdit: () => void;
  onDelete: () => void;
}

// Utility Types
export type MemorySortBy = 
  | 'timestamp_desc' 
  | 'timestamp_asc' 
  | 'importance_desc' 
  | 'importance_asc' 
  | 'relevance_desc' 
  | 'access_count_desc';

export type MemoryGroupBy = 
  | 'date' 
  | 'type' 
  | 'importance' 
  | 'event_type' 
  | 'category' 
  | 'emotional_context';

export interface MemoryAnalytics {
  memoryCreationTrend: Array<{ date: string; count: number }>;
  importanceDistribution: Record<ImportanceLevel, number>;
  typeDistribution: Record<MemoryType, number>;
  topTags: Array<{ tag: string; count: number }>;
  emotionalPatterns: Array<{ emotion: string; count: number; trend: 'up' | 'down' | 'stable' }>;
  milestoneProgress: Array<{ type: MilestoneType; achieved: boolean; date?: string }>;
  relationshipDepth: {
    conversationsCount: number;
    sharedExperiences: number;
    conflictsResolved: number;
    intimacyLevel: number; // 0-100
  };
}