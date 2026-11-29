# 🚀 Quick Reference Card

## Essential Commands

```bash
npm run dev              # Start dev server (port 5173)
npm run build           # Production build
npm run type-check      # Check TypeScript
npm run lint            # Run linter
```

## Common File Locations

| Need | File |
|------|------|
| App config | `src/config/app.ts` |
| Supabase | `src/config/supabase.ts` |
| Database | `src/db/migrations.sql` |
| Types | `src/types/*.ts` |
| Stores | `src/stores/*.ts` |
| Services | `src/utils/*.ts` |
| Styling | `src/styles/globals.css` |
| Components | `src/components/**/*.tsx` |

## Import Paths

```typescript
// Use these aliases in your imports:
@/           → src/
@components/ → src/components/
@stores/     → src/stores/
@types/      → src/types/
@utils/      → src/utils/
@styles/     → src/styles/
@db/         → src/db/
```

## Using Stores

```typescript
import { useAuthStore } from '@stores/authStore';

function MyComponent() {
  const { user, login, logout } = useAuthStore();
  
  if (!user) return <p>Not logged in</p>;
  return <p>Hello {user.email}</p>;
}
```

## Using Services

```typescript
import { conversationService } from '@utils/conversationService';

// Send a message
await conversationService.sendMessage(conversationId, {
  content: 'Hello!',
  type: 'text'
});

// Fetch conversations
const convos = await conversationService.getConversations(limit: 50);
```

## Database Access

```typescript
import { supabase } from '@/config/supabase';

// Query
const { data, error } = await supabase
  .from('messages')
  .select('*')
  .eq('conversation_id', id);

// Insert
await supabase
  .from('messages')
  .insert({ content: 'Hi', conversation_id: id });

// Update
await supabase
  .from('messages')
  .update({ content: 'Updated' })
  .eq('id', messageId);

// Delete
await supabase
  .from('messages')
  .delete()
  .eq('id', messageId);
```

## Real-time Subscriptions

```typescript
import { supabase } from '@/config/supabase';

// Subscribe to messages
const channel = supabase
  .channel(`messages:${conversationId}`)
  .on(
    'postgres_changes',
    {
      event: 'INSERT',
      schema: 'public',
      table: 'messages',
      filter: `conversation_id=eq.${conversationId}`
    },
    (payload) => {
      console.log('New message:', payload.new);
    }
  )
  .subscribe();

// Cleanup
channel.unsubscribe();
```

## Component Template

```typescript
import { ReactNode } from 'react';

interface MyComponentProps {
  children?: ReactNode;
  title: string;
}

export function MyComponent({ children, title }: MyComponentProps) {
  return (
    <div className="container">
      <h1 className="text-2xl font-bold">{title}</h1>
      {children}
    </div>
  );
}
```

## Type Definitions

```typescript
// User
interface User {
  id: string;
  email: string;
  username: string;
  avatar_url?: string;
  created_at: string;
}

// Message
interface Message {
  id: string;
  content: string;
  conversation_id: string;
  sender_id: string;
  created_at: string;
  updated_at?: string;
  deleted_at?: string;
  reactions?: Record<string, string[]>;
}

// Conversation
interface Conversation {
  id: string;
  type: 'direct' | 'group';
  name?: string;
  avatar_url?: string;
  created_at: string;
  updated_at: string;
  last_message?: Message;
  unread_count: number;
}
```

## Common CSS Classes

```html
<!-- Containers -->
<div class="container">           <!-- Max-width wrapper -->
<div class="p-4">                 <!-- Padding 1rem -->
<div class="mb-4">                <!-- Margin bottom 1rem -->

<!-- Text -->
<div class="text-sm">             <!-- Small text -->
<div class="text-lg">             <!-- Large text -->
<div class="text-center">         <!-- Center text -->
<div class="font-bold">           <!-- Bold text -->

<!-- Layout -->
<div class="flex gap-4">           <!-- Flexbox with gap -->
<div class="grid grid-cols-2">     <!-- 2-column grid -->
<div class="flex-1">               <!-- Flex 1 (grow) -->

<!-- Colors -->
<div class="bg-teal-500">          <!-- Teal background -->
<div class="text-mint-500">        <!-- Mint text -->
<div class="border border-gray-200"><!-- Border -->

<!-- Responsive -->
<div class="hidden md:flex">        <!-- Hidden on mobile -->
<div class="flex md:hidden">        <!-- Visible on mobile only -->
```

## Validation Examples

```typescript
import { validation } from '@utils/validation';

// Email
const isValid = validation.isValidEmail('user@example.com');

// Username
const isValid = validation.isValidUsername('john_doe');

// Password
const isValid = validation.isValidPassword('SecureP@ss123');
```

## Date Formatting

```typescript
import { dateFormatter } from '@utils/dateFormatter';

// Format timestamp
const formatted = dateFormatter.formatTime(new Date());
// Output: "2:30 PM"

// Relative time
const relative = dateFormatter.formatRelativeTime(new Date());
// Output: "2 minutes ago"

// Date string
const date = dateFormatter.formatDate(new Date());
// Output: "Jan 15, 2024"
```

## TypeScript Tips

```typescript
// Optional properties
interface User {
  name?: string;        // May not exist
}

// Union types
type MessageType = 'text' | 'image' | 'video';

// Generic types
interface Response<T> {
  data: T;
  error?: string;
}

// Partial updates
type UpdateUser = Partial<User>;

// Pick specific fields
type UserPreview = Pick<User, 'id' | 'name'>;
```

## Debugging Tips

```typescript
// Log store state
console.log(useAuthStore.getState());

// Get current store values outside components
const { user } = useAuthStore.getState();

// Watch for changes (React component)
useEffect(() => {
  const unsubscribe = useAuthStore.subscribe(
    state => state.user,
    user => console.log('User changed:', user)
  );
  return unsubscribe;
}, []);
```

## Environment Variables

Required in `.env.local`:
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

Access in code:
```typescript
const url = import.meta.env.VITE_SUPABASE_URL;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY;
```

## Git Workflow

```bash
# Create feature branch
git checkout -b feature/chat-list

# Make changes, then commit
git add .
git commit -m "feat: add chat list component"

# Push to GitHub
git push origin feature/chat-list

# Create pull request on GitHub
```

## Performance Tips

1. **Lazy load components**
   ```typescript
   const ChatWindow = lazy(() => import('./ChatWindow'));
   ```

2. **Memoize components**
   ```typescript
   export const Message = memo(MessageComponent);
   ```

3. **Use useCallback for event handlers**
   ```typescript
   const handleSend = useCallback(() => { ... }, []);
   ```

4. **Paginate large lists**
   ```typescript
   const { data, hasMore } = await service.getMessages(limit: 50);
   ```

## Common Errors & Solutions

| Error | Solution |
|-------|----------|
| "Cannot find module" | Check import path and vite.config.ts aliases |
| "RLS policy violation" | Ensure user is logged in and has permission |
| "Supabase connection failed" | Check .env.local and URL format |
| "Type mismatch" | Run `npm run type-check` to see details |
| "Module not found" | Run `npm install` to get dependencies |

## Useful Links

- 📚 [React Docs](https://react.dev)
- 🦾 [TypeScript Handbook](https://www.typescriptlang.org/docs)
- ⚡ [Vite Docs](https://vitejs.dev)
- 🗄️ [Supabase Docs](https://supabase.com/docs)
- 🏪 [Zustand Docs](https://github.com/pmndrs/zustand)
- 🎨 [Lucide Icons](https://lucide.dev)

---

**Last Updated**: Initial Creation  
**For Full Details**: See README.md, IMPLEMENTATION_CHECKLIST.md, and STATUS.md
