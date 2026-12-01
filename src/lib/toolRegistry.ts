/** أدوات الكومبوزر التي تنفّذ فعلًا خارج نطاق الدردشة النصّية. */
export type ComposerTool = 'image' | 'search' | 'deep';

export const TOOL_META: Record<ComposerTool, { title: string; description: string; icon: string }> = {
  image: { title: 'Create image', description: 'Visualize anything', icon: 'image' },
  search: { title: 'Web search', description: 'Find real-time news and info', icon: 'globe' },
  deep: { title: 'Deep research', description: 'Get a detailed report', icon: 'research' },
};
