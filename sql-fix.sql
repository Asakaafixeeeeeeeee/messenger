DROP POLICY IF EXISTS "Users can update their own profile" ON users;
CREATE POLICY "Users can update their own profile" ON users FOR UPDATE USING (auth.uid() = id) WITH CHECK (auth.uid() = id);
DROP POLICY IF EXISTS "Users can search other users" ON users;
CREATE POLICY "Users can view all user profiles" ON users FOR SELECT USING (TRUE);
CREATE INDEX IF NOT EXISTS idx_users_phone_number_verified ON users(phone_number, phone_verified) WHERE phone_number IS NOT NULL AND phone_verified = TRUE;
