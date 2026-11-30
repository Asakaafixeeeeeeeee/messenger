import React, { useState } from 'react';
import { Plus, X, MessageSquare, Users, Mic, TrendingUp, Phone } from 'lucide-react';
import '../ChatsPage.css';

interface PlusMenuProps {
  onNewChat: () => void;
  onNewGroup: () => void;
  onNewChannel: () => void;
  onNewCommunity: () => void;
  onAddNumber: () => void;
}

export default function PlusMenu({
  onNewChat,
  onNewGroup,
  onNewChannel,
  onNewCommunity,
  onAddNumber,
}: PlusMenuProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleClick = (callback: () => void) => {
    callback();
    setIsOpen(false);
  };

  if (isOpen) {
    return (
      <div className="plus-menu-open">
        <button
          className="plus-menu-close"
          onClick={() => setIsOpen(false)}
          title="Close menu"
        >
          <X size={24} />
        </button>

        <div className="plus-menu-items">
          <button className="plus-menu-item" onClick={() => handleClick(onAddNumber)}>
            <Phone size={20} />
            <span>Add Number</span>
          </button>

          <button className="plus-menu-item" onClick={() => handleClick(onNewChat)}>
            <MessageSquare size={20} />
            <span>New Chat</span>
          </button>

          <button className="plus-menu-item" onClick={() => handleClick(onNewGroup)}>
            <Users size={20} />
            <span>New Group</span>
          </button>

          <button className="plus-menu-item" onClick={() => handleClick(onNewChannel)}>
            <Mic size={20} />
            <span>New Channel</span>
          </button>

          <button className="plus-menu-item" onClick={() => handleClick(onNewCommunity)}>
            <Users size={20} />
            <span>New Community</span>
          </button>

          <button className="plus-menu-item" onClick={() => handleClick(onAddNumber)}>
            <TrendingUp size={20} />
            <span>Status</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <button
      className="new-chat-btn plus-menu-toggle"
      onClick={() => setIsOpen(true)}
      title="Start new chat or group"
    >
      <Plus size={24} />
    </button>
  );
}
