
'use client';

import * as React from 'react';
import type { User, Conversation, CallSession } from '@/lib/data';

export const AppContext = React.createContext<{
    currentUser: User | null;
    conversations: Conversation[];
    updateConversation: (updatedConvo: Conversation) => void;
    createConversation: (participants: User[]) => Promise<void>;
    setCurrentUser: (user: User | null) => void;
    isFreeMode: boolean;
    toggleFreeMode: () => void;
    incomingCall: CallSession | null;
    setIncomingCall: (call: CallSession | null) => void;
} | null>(null);
