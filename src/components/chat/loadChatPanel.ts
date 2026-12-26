/** The chat drawer is only downloaded when someone is about to use it (hover, focus, tap or an "Ask AI" button). */
export const loadChatPanel = () => import("./ChatPanel");
export const warmChatPanel = () => void loadChatPanel().catch(() => {});
