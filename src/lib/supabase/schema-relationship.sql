-- MBTI Relationship Connection Map Schema
-- Run this in Supabase SQL Editor

-- 1. Children table - child profiles (one parent can have multiple children)
CREATE TABLE IF NOT EXISTS children (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  name TEXT NOT NULL,
  mbti_type TEXT CHECK (mbti_type ~ '^[EI][SN][TF][JP]$'),
  birth_year INTEGER,
  avatar_emoji TEXT DEFAULT '👧',
  invite_code TEXT UNIQUE,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Connections table - relationship connections
CREATE TABLE IF NOT EXISTS connections (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  child_id UUID REFERENCES children(id) ON DELETE CASCADE NOT NULL,
  relation_type TEXT NOT NULL CHECK (relation_type IN ('friend','mother','father','grandmother','grandfather','teacher','other')),
  related_name TEXT NOT NULL,
  related_mbti TEXT CHECK (related_mbti ~ '^[EI][SN][TF][JP]$'),
  related_user_id UUID REFERENCES auth.users(id),
  related_child_id UUID REFERENCES children(id),
  status TEXT DEFAULT 'active' CHECK (status IN ('pending','active','removed')),
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Relationship reports table - purchased detailed reports
CREATE TABLE IF NOT EXISTS relationship_reports (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  connection_id UUID REFERENCES connections(id) NOT NULL,
  order_id UUID,
  child_mbti TEXT NOT NULL,
  related_mbti TEXT NOT NULL,
  relation_type TEXT NOT NULL,
  report_data JSONB,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- RLS Policies
ALTER TABLE children ENABLE ROW LEVEL SECURITY;
ALTER TABLE connections ENABLE ROW LEVEL SECURITY;
ALTER TABLE relationship_reports ENABLE ROW LEVEL SECURITY;

-- Children: users can only see/modify their own children
CREATE POLICY "Users can view own children" ON children FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own children" ON children FOR INSERT WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users can update own children" ON children FOR UPDATE USING (auth.uid() = user_id);
CREATE POLICY "Users can delete own children" ON children FOR DELETE USING (auth.uid() = user_id);

-- Connections: users can manage connections for their own children
CREATE POLICY "Users can view connections for own children" ON connections FOR SELECT USING (
  child_id IN (SELECT id FROM children WHERE user_id = auth.uid())
);
CREATE POLICY "Users can insert connections for own children" ON connections FOR INSERT WITH CHECK (
  child_id IN (SELECT id FROM children WHERE user_id = auth.uid())
);
CREATE POLICY "Users can update connections for own children" ON connections FOR UPDATE USING (
  child_id IN (SELECT id FROM children WHERE user_id = auth.uid())
);
CREATE POLICY "Users can delete connections for own children" ON connections FOR DELETE USING (
  child_id IN (SELECT id FROM children WHERE user_id = auth.uid())
);

-- Relationship reports: users can only see their own reports
CREATE POLICY "Users can view own reports" ON relationship_reports FOR SELECT USING (auth.uid() = user_id);
CREATE POLICY "Users can insert own reports" ON relationship_reports FOR INSERT WITH CHECK (auth.uid() = user_id);

-- Indexes
CREATE INDEX IF NOT EXISTS idx_children_user_id ON children(user_id);
CREATE INDEX IF NOT EXISTS idx_children_invite_code ON children(invite_code);
CREATE INDEX IF NOT EXISTS idx_connections_child_id ON connections(child_id);
CREATE INDEX IF NOT EXISTS idx_relationship_reports_connection_id ON relationship_reports(connection_id);
CREATE INDEX IF NOT EXISTS idx_relationship_reports_user_id ON relationship_reports(user_id);

-- Insert relationship report product
INSERT INTO products (slug, name, price, tier, active) VALUES
('relationship-report', '関係コンサルティングレポート', 980, 'relationship', true)
ON CONFLICT (slug) DO NOTHING;
