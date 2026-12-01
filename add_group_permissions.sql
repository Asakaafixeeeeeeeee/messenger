-- Add group permissions column to conversations table
ALTER TABLE conversations ADD COLUMN IF NOT EXISTS permissions TEXT CHECK (permissions IN ('everyone', 'admins')) DEFAULT 'everyone';

-- Add index for group type lookups
CREATE INDEX IF NOT EXISTS idx_conversations_type_permissions ON conversations(type, permissions) WHERE type = 'group';
