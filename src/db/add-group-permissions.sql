-- Add group permissions column to conversations table
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS permissions TEXT CHECK (permissions IN ('everyone', 'admins')) DEFAULT 'everyone';
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS member_limit INTEGER DEFAULT 3000;

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_conversations_created_by ON conversations(created_by);
CREATE INDEX IF NOT EXISTS idx_conversations_type ON conversations(type);
