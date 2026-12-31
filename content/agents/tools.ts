/* Current tool picks, kept out of the videos so they can change without re-rendering. Update `CHECKED` whenever you
 * re-check them, and keep a source for every claim. Prices move often: link, don't promise. */
export const CHECKED = "31 December 2026";
export interface Pick { name: string; use: string; note: string; href: string }
export const PICKS: { job: string; lesson: string; picks: Pick[] }[] = [
  { job: "A personal agent", lesson: "ag-1-2", picks: [
    { name: "Muse", use: "Errands and planning you can watch", note: "From Meta. App, WhatsApp, web and Mac, with a free tier. Asks before sensitive actions. Opt out if you don't want your chats used for training.", href: "https://about.fb.com/news/2026/09/introducing-muse-personal-ai-agent/" },
    { name: "Instinct", use: "Getting things done by text message", note: "Connects to mail, calendar and chat apps. New app of its own since December. Reported as invite-only, so you may have to wait.", href: "https://techcrunch.com/2026/12/10/ai-agent-instinct-rolls-out-its-own-app-ahead-of-whatsapp-removal/" }] },
  { job: "Everyday work and files", lesson: "ag-1-4", picks: [
    { name: "Claude", use: "Projects, connectors and scheduled tasks", note: "Cowork projects keep files, instructions and memory together. Scheduled tasks can run in the cloud while your computer is off.", href: "https://support.claude.com/en/articles/14116274-organize-your-tasks-with-projects-in-claude-cowork" },
    { name: "Codex", use: "Hands-on work in folders, coding or not", note: "OpenAI's app. Supports skills and scheduled automations.", href: "https://openai.com/index/introducing-the-codex-app/" }] },
  { job: "Video", lesson: "ag-1-8", picks: [
    { name: "Higgsfield", use: "Many video models in one place", note: "Paid by credits. The entry plan may cover only some models.", href: "https://higgsfield.ai" },
    { name: "Google Flow (Veo)", use: "Realistic shots with sound", note: "Included with Google's AI plans.", href: "https://labs.google/flow" },
    { name: "Kling", use: "Low-cost clips", note: "Check the rights on the free tier before using clips for work.", href: "https://klingai.com" }] },
  { job: "Images", lesson: "ag-1-8", picks: [
    { name: "ChatGPT Images", use: "All-round images and edits", note: "Often ranked first overall in late 2026 comparisons.", href: "https://chatgpt.com" },
    { name: "Nano Banana in Gemini", use: "A good free start", note: "Edit by chatting with it.", href: "https://gemini.google.com" },
    { name: "Midjourney", use: "The most styled look", note: "Paid.", href: "https://www.midjourney.com" },
    { name: "Ideogram", use: "Posters and text in images", note: "Usually the pick when words must be readable.", href: "https://ideogram.ai" }] },
  { job: "Voice and music", lesson: "ag-1-8", picks: [
    { name: "ElevenLabs", use: "Voice-overs", note: "Sources disagree on what the free tier allows commercially, so read the terms.", href: "https://elevenlabs.io" },
    { name: "Suno", use: "Songs with vocals", note: "Commercial use needs a paid plan.", href: "https://suno.com" },
    { name: "Stable Audio", use: "Instrumentals and loops", note: "Small free monthly allowance.", href: "https://stableaudio.com" }] },
  { job: "Research", lesson: "ag-1-9", picks: [
    { name: "Perplexity", use: "Web answers with sources", note: "Open the source before you repeat a claim.", href: "https://www.perplexity.ai" },
    { name: "Gemini Notebook", use: "Questions about your own documents", note: "Called NotebookLM until July 2026. Free tier available.", href: "https://notebooklm.google.com" }] },
  { job: "Meetings", lesson: "ag-1-9", picks: [
    { name: "Granola", use: "Notes from meetings", note: "Free plan keeps a limited history.", href: "https://www.granola.ai" },
    { name: "Otter", use: "Full transcripts", note: "Tell people when you record.", href: "https://otter.ai" }] },
  { job: "Slides", lesson: "ag-1-9", picks: [
    { name: "Gamma", use: "A first deck from a prompt", note: "Free credits when you sign up.", href: "https://gamma.app" },
    { name: "Gemini in Slides, Copilot in PowerPoint", use: "Working in a deck you already have", note: "Comes with some Google and Microsoft plans.", href: "https://workspace.google.com" }] },
];
