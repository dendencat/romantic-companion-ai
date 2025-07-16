-- Database initialization script for Romantic Companion AI

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "pg_trgm";

-- Create schemas
CREATE SCHEMA IF NOT EXISTS users;
CREATE SCHEMA IF NOT EXISTS relationships;
CREATE SCHEMA IF NOT EXISTS interactions;
CREATE SCHEMA IF NOT EXISTS analytics;
CREATE SCHEMA IF NOT EXISTS content;

-- Users table
CREATE TABLE IF NOT EXISTS users.profiles (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    username VARCHAR(50) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    full_name VARCHAR(100),
    birth_date DATE,
    timezone VARCHAR(50) DEFAULT 'UTC',
    language VARCHAR(10) DEFAULT 'en',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_login TIMESTAMP WITH TIME ZONE,
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT FALSE,
    metadata JSONB DEFAULT '{}'
);

-- User preferences table
CREATE TABLE IF NOT EXISTS users.preferences (
    user_id UUID PRIMARY KEY REFERENCES users.profiles(id) ON DELETE CASCADE,
    romantic_style VARCHAR(20) DEFAULT 'balanced',
    communication_frequency VARCHAR(20) DEFAULT 'normal',
    privacy_level VARCHAR(20) DEFAULT 'medium',
    notification_preferences JSONB DEFAULT '{}',
    voice_preferences JSONB DEFAULT '{}',
    theme_preferences JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Relationship affinity table
CREATE TABLE IF NOT EXISTS relationships.affinity (
    user_id UUID PRIMARY KEY REFERENCES users.profiles(id) ON DELETE CASCADE,
    emotional_connection FLOAT DEFAULT 0.0,
    trust_level FLOAT DEFAULT 0.0,
    intimacy FLOAT DEFAULT 0.0,
    compatibility FLOAT DEFAULT 0.0,
    attraction FLOAT DEFAULT 0.0,
    commitment FLOAT DEFAULT 0.0,
    shared_experiences INTEGER DEFAULT 0,
    conflict_resolution FLOAT DEFAULT 0.0,
    last_updated TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    history JSONB DEFAULT '[]'
);

-- Emotional states table
CREATE TABLE IF NOT EXISTS relationships.emotional_states (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    primary_emotion VARCHAR(20) NOT NULL,
    intensity FLOAT NOT NULL,
    secondary_emotions JSONB DEFAULT '[]',
    triggers JSONB DEFAULT '[]',
    context TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    mood_history JSONB DEFAULT '[]'
);

-- Interactions table
CREATE TABLE IF NOT EXISTS interactions.conversations (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    session_id UUID,
    message_type VARCHAR(20) NOT NULL, -- 'user', 'ai', 'system'
    content TEXT NOT NULL,
    emotion VARCHAR(20),
    sentiment FLOAT,
    intent VARCHAR(50),
    response_time_ms INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    metadata JSONB DEFAULT '{}'
);

-- Voice interactions table
CREATE TABLE IF NOT EXISTS interactions.voice_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    session_id UUID,
    audio_file_path VARCHAR(500),
    transcription TEXT,
    detected_emotions JSONB DEFAULT '{}',
    voice_characteristics JSONB DEFAULT '{}',
    duration_seconds INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Multi-modal content table
CREATE TABLE IF NOT EXISTS content.media_content (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    content_type VARCHAR(20) NOT NULL, -- 'image', 'gif', 'emoji', 'sticker'
    file_path VARCHAR(500),
    content_data JSONB,
    emotion_analysis JSONB DEFAULT '{}',
    appropriateness_rating VARCHAR(20) DEFAULT 'general',
    romantic_relevance FLOAT DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Romantic features usage table
CREATE TABLE IF NOT EXISTS content.romantic_features (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    feature_type VARCHAR(50) NOT NULL, -- 'virtual_date', 'poem', 'love_letter', etc.
    feature_data JSONB NOT NULL,
    usage_count INTEGER DEFAULT 1,
    satisfaction_rating FLOAT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    last_used TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Analytics events table
CREATE TABLE IF NOT EXISTS analytics.events (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    event_type VARCHAR(50) NOT NULL,
    event_data JSONB NOT NULL,
    session_id UUID,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    context JSONB DEFAULT '{}'
);

-- Relationship health metrics table
CREATE TABLE IF NOT EXISTS analytics.health_metrics (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    overall_health FLOAT NOT NULL,
    health_status VARCHAR(20) NOT NULL,
    dimension_scores JSONB NOT NULL,
    trend_direction VARCHAR(20),
    risk_factors JSONB DEFAULT '[]',
    strengths JSONB DEFAULT '[]',
    recommendations JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Predictions table
CREATE TABLE IF NOT EXISTS analytics.predictions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    prediction_type VARCHAR(50) NOT NULL,
    prediction_value FLOAT NOT NULL,
    confidence FLOAT NOT NULL,
    time_horizon_days INTEGER NOT NULL,
    factors JSONB DEFAULT '[]',
    recommendations JSONB DEFAULT '[]',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP WITH TIME ZONE
);

-- Insights table
CREATE TABLE IF NOT EXISTS analytics.insights (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID REFERENCES users.profiles(id) ON DELETE CASCADE,
    insight_type VARCHAR(50) NOT NULL,
    title VARCHAR(200) NOT NULL,
    description TEXT NOT NULL,
    importance FLOAT NOT NULL,
    actionable_steps JSONB DEFAULT '[]',
    expected_impact TEXT,
    confidence FLOAT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    acknowledged_at TIMESTAMP WITH TIME ZONE,
    dismissed_at TIMESTAMP WITH TIME ZONE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users.profiles(email);
CREATE INDEX IF NOT EXISTS idx_users_username ON users.profiles(username);
CREATE INDEX IF NOT EXISTS idx_users_created_at ON users.profiles(created_at);
CREATE INDEX IF NOT EXISTS idx_users_last_login ON users.profiles(last_login);

CREATE INDEX IF NOT EXISTS idx_conversations_user_id ON interactions.conversations(user_id);
CREATE INDEX IF NOT EXISTS idx_conversations_session_id ON interactions.conversations(session_id);
CREATE INDEX IF NOT EXISTS idx_conversations_created_at ON interactions.conversations(created_at);
CREATE INDEX IF NOT EXISTS idx_conversations_message_type ON interactions.conversations(message_type);

CREATE INDEX IF NOT EXISTS idx_voice_sessions_user_id ON interactions.voice_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_session_id ON interactions.voice_sessions(session_id);
CREATE INDEX IF NOT EXISTS idx_voice_sessions_created_at ON interactions.voice_sessions(created_at);

CREATE INDEX IF NOT EXISTS idx_media_content_user_id ON content.media_content(user_id);
CREATE INDEX IF NOT EXISTS idx_media_content_type ON content.media_content(content_type);
CREATE INDEX IF NOT EXISTS idx_media_content_created_at ON content.media_content(created_at);

CREATE INDEX IF NOT EXISTS idx_romantic_features_user_id ON content.romantic_features(user_id);
CREATE INDEX IF NOT EXISTS idx_romantic_features_type ON content.romantic_features(feature_type);
CREATE INDEX IF NOT EXISTS idx_romantic_features_last_used ON content.romantic_features(last_used);

CREATE INDEX IF NOT EXISTS idx_analytics_events_user_id ON analytics.events(user_id);
CREATE INDEX IF NOT EXISTS idx_analytics_events_type ON analytics.events(event_type);
CREATE INDEX IF NOT EXISTS idx_analytics_events_timestamp ON analytics.events(timestamp);
CREATE INDEX IF NOT EXISTS idx_analytics_events_session_id ON analytics.events(session_id);

CREATE INDEX IF NOT EXISTS idx_health_metrics_user_id ON analytics.health_metrics(user_id);
CREATE INDEX IF NOT EXISTS idx_health_metrics_created_at ON analytics.health_metrics(created_at);

CREATE INDEX IF NOT EXISTS idx_predictions_user_id ON analytics.predictions(user_id);
CREATE INDEX IF NOT EXISTS idx_predictions_type ON analytics.predictions(prediction_type);
CREATE INDEX IF NOT EXISTS idx_predictions_expires_at ON analytics.predictions(expires_at);

CREATE INDEX IF NOT EXISTS idx_insights_user_id ON analytics.insights(user_id);
CREATE INDEX IF NOT EXISTS idx_insights_type ON analytics.insights(insight_type);
CREATE INDEX IF NOT EXISTS idx_insights_created_at ON analytics.insights(created_at);

-- Create update triggers for updated_at fields
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = CURRENT_TIMESTAMP;
    RETURN NEW;
END;
$$ language 'plpgsql';

CREATE TRIGGER update_users_profiles_updated_at 
    BEFORE UPDATE ON users.profiles 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_preferences_updated_at 
    BEFORE UPDATE ON users.preferences 
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Create function for cleaning old data
CREATE OR REPLACE FUNCTION cleanup_old_data()
RETURNS void AS $$
BEGIN
    -- Delete old conversation data (older than 1 year)
    DELETE FROM interactions.conversations 
    WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '1 year';
    
    -- Delete old voice sessions (older than 6 months)
    DELETE FROM interactions.voice_sessions 
    WHERE created_at < CURRENT_TIMESTAMP - INTERVAL '6 months';
    
    -- Delete expired predictions
    DELETE FROM analytics.predictions 
    WHERE expires_at < CURRENT_TIMESTAMP;
    
    -- Delete old analytics events (older than 3 months)
    DELETE FROM analytics.events 
    WHERE timestamp < CURRENT_TIMESTAMP - INTERVAL '3 months';
    
    -- Delete old health metrics (keep only last 100 per user)
    DELETE FROM analytics.health_metrics 
    WHERE id NOT IN (
        SELECT id FROM (
            SELECT id, ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY created_at DESC) as rn
            FROM analytics.health_metrics
        ) t WHERE rn <= 100
    );
END;
$$ LANGUAGE plpgsql;

-- Create initial admin user (password: admin123)
INSERT INTO users.profiles (username, email, password_hash, full_name, is_active, is_verified)
VALUES (
    'admin',
    'admin@romanticcompanion.ai',
    '$2b$12$LQv3c1yqBWVHxkd0LHAkCOYz6TtxMQJqhN8/LewEyYqHJNmzXRrHu', -- hashed 'admin123'
    'System Administrator',
    TRUE,
    TRUE
) ON CONFLICT (username) DO NOTHING;

-- Create preferences for admin user
INSERT INTO users.preferences (user_id, romantic_style, communication_frequency, privacy_level)
SELECT id, 'balanced', 'normal', 'high'
FROM users.profiles 
WHERE username = 'admin'
ON CONFLICT (user_id) DO NOTHING;

-- Create affinity record for admin user
INSERT INTO relationships.affinity (user_id)
SELECT id FROM users.profiles WHERE username = 'admin'
ON CONFLICT (user_id) DO NOTHING;

-- Grant permissions
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA users TO romantic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA relationships TO romantic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA interactions TO romantic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA analytics TO romantic_user;
GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA content TO romantic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA users TO romantic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA relationships TO romantic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA interactions TO romantic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA analytics TO romantic_user;
GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA content TO romantic_user;