-- Part 2: Create all indexes
-- Run this after Part 1

CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_conversations_type ON conversations(type);
CREATE INDEX idx_conversation_members_user ON conversation_members(user_id);
CREATE INDEX idx_conversation_members_conversation ON conversation_members(conversation_id);
CREATE INDEX idx_messages_conversation ON messages(conversation_id);
CREATE INDEX idx_messages_sender ON messages(sender_id);
CREATE INDEX idx_messages_created_at ON messages(created_at);
CREATE INDEX idx_statuses_user ON statuses(user_id);
CREATE INDEX idx_statuses_expires ON statuses(expires_at);
CREATE INDEX idx_blocked_users_blocker ON blocked_users(user_id);
CREATE INDEX idx_group_invites_group ON group_invites(group_id);
CREATE INDEX idx_group_invites_code ON group_invites(code);
