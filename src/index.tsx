import React from 'react';
import { defineExtension, type ExtensionDashboardProps, type ExtensionWindowProps } from '@grove/sdk';
import { TypingPracticeView } from './TypingPracticeView';

export default defineExtension({
  id: 'typing-practice',
  DashboardView: ({ host }: ExtensionDashboardProps) => (
    <div className="flex h-full w-full items-center justify-center p-4">
      <TypingPracticeView onClose={() => void host.closeCurrentWindow()} />
    </div>
  ),
  windows: {
    'typing-practice': ({ host }: ExtensionWindowProps) => (
      <div className="flex h-full w-full items-center justify-center p-4">
        <TypingPracticeView onClose={() => void host.closeCurrentWindow()} />
      </div>
    ),
  },
});
