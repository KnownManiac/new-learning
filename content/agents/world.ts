/* The Errand Road: every place, keeper and gate question. Story and rules: design/agents-world.md. */
import type { LocationSrc } from "./types";

export const WORLD = {
  name: "The Errand Road",
  premise: "Raise a small helper light from the harbour town of Lowlight to the dark lighthouse at Dawnwatch, and learn what an AI agent needs before you can trust it to work while you sleep.",
  places: 15,
};

export const PROLOGUE: { who: "quill" | "pip"; text: string }[] = [
  { who: "quill", text: "Evening. You'll want this." },
  { who: "pip", text: "It isn't lit. Is it broken?" },
  { who: "quill", text: "It's a Wick. It will do any errand you give it. It just doesn't know anything about you yet." },
  { who: "pip", text: "So it's like asking the chat-thing a question?" },
  { who: "quill", text: "No. That one answers. This one goes and does. That difference is the whole road." },
  { who: "pip", text: "Where does the road go?" },
  { who: "quill", text: "Up there. Dawnwatch has been dark since the keeper left. One day your Wick keeps that light alone, all night, with nobody watching." },
  { who: "quill", text: "First it has to learn to live in your house. Mind the hedgehog." },
];

export const LOCATIONS: LocationSrc[] = [
  { id: "cottage", section: 1, name: "Latchkey Cottage", topic: "Personal agents", blurb: "Who you let in, and which keys they get.", tint: "#F2B95A", pos: [25, 76], built: true,
    keeper: { id: "nib", name: "Nib", title: "the keyring hedgehog" },
    lessons: [
      { id: "ag-1-1", code: "1.1", title: "Answers or Errands", subtitle: "Chatbot or personal agent", module: "a1_1", gate: {
        q: "What can a personal agent do that a chatbot can't? Give me the difference in your own words.",
        rubric: ["a chatbot only replies with text and you do the acting", "an agent takes actions for you (uses tools or apps, carries out steps)", "it works toward a goal over several steps"],
        hint1: "Think about who does the doing after the answer arrives.",
        hint2: "One talks at the door. The other comes in and uses your things to finish the job.",
        answer: "A chatbot answers and leaves the work to you. A personal agent is given a goal and takes the steps itself, using the tools and accounts you let it use." } },
      { id: "ag-1-2", code: "1.2", title: "Meet the Helpers", subtitle: "Muse, Instinct and friends", module: "a1_2", gate: {
        q: "Pick one personal agent from the lesson. What kind of job is it good for, and what would you not give it?",
        rubric: ["names one agent from the lesson, such as Muse or Instinct", "a job that suits it: Muse for errands and planning with approvals you can watch, Instinct for getting things done over text messages with your work apps connected", "one job it suits poorly or should not get, with a reason, such as company data or payments nobody checks"],
        hint1: "Each one was built around one kind of work. Which was which?",
        hint2: "Recall the side-by-side comparison in the video: what each is for, and where it falls short.",
        answer: "I'd use Muse for errands and planning, because I can watch it work and it asks before it spends. If I live in my text messages, Instinct fits better. I wouldn't give either one my company's data or let it pay for things I haven't checked." } },
      { id: "ag-1-3", code: "1.3", title: "Which Keys to Hand Over", subtitle: "What an agent may touch", module: "a1_3", gate: {
        q: "You're setting up a new agent. How do you decide what it gets access to and what you hold back?",
        rubric: ["give only what the task needs (least access)", "hold back the things where a mistake is costly or can't be undone (money, passwords, sending or deleting on your behalf) or keep approval on them", "start small and widen as it earns trust"],
        hint1: "Think keys, not the whole keyring.",
        hint2: "What does this job need, and what would hurt most if it went wrong?",
        answer: "Give it only what the job needs, start with read-only where you can, and keep back or require your approval for anything costly or irreversible, like payments, passwords, sending and deleting. Widen access as it proves itself." } },
    ] },
  { id: "workshop", section: 1, name: "The Morning Workshop", topic: "Your daily setup", blurb: "Set the bench once, work well every day.", tint: "#E59A6B", pos: [51, 82], built: true,
    keeper: { id: "bellows", name: "Bellows", title: "the kettle crab" },
    lessons: [
      { id: "ag-1-4", code: "1.4", title: "Set the Bench Once", subtitle: "Claude for daily use", module: "a1_4", gate: {
        q: "You keep re-explaining the same background every time you open a new chat. Which parts of your setup fix that, and how?",
        rubric: ["standing instructions tell it how you want it to work every time", "a project keeps the files and instructions for one area of work together", "memory or connectors let it carry or fetch your context instead of you pasting it"],
        hint1: "Where can you write something once so it applies to every chat?",
        hint2: "Four parts: instructions, projects, memory, connectors. Which holds your background?",
        answer: "Put how you like to work in your instructions, keep each area of work in a project with its own files and notes, and let memory and connectors bring in what it has learned and what's in your apps, so you stop pasting it." } },
      { id: "ag-1-5", code: "1.5", title: "Hands in Your Folders", subtitle: "Claude Code and Codex, coding or not", module: "a1_5", gate: {
        q: "These are called coding tools. What makes them useful for work that isn't coding? Give one example.",
        rubric: ["they work directly on files and folders on your computer and can run commands", "so they act instead of just advising", "a plausible non-coding example (sort and rename a folder, analyse spreadsheets, draft a report from a folder of notes)"],
        hint1: "Where do they work, compared with a chat window?",
        hint2: "They can open, change and create files on your machine. What chore does that make possible?",
        answer: "They work inside your folders and can read, change and create files and run commands, so they can do the job, not describe it. For example, turning a folder of messy receipts into one tidy spreadsheet." } },
      { id: "ag-1-6", code: "1.6", title: "The Jig and the Bell", subtitle: "Skills and scheduled tasks", module: "a1_6", gate: {
        q: "When should a piece of work become a skill, and when should it become a scheduled task?",
        rubric: ["a skill is saved instructions for a job you repeat, used when that job comes up", "a scheduled task runs on a timetable without you asking", "you can tell them apart by trigger: \"whenever I ask for this\" versus \"every Monday at eight\""],
        hint1: "One waits for you. One doesn't.",
        hint2: "Think of a jig on the bench versus the bell on the wall.",
        answer: "If I keep explaining the same job, I save it as a skill so it's done my way whenever I ask. If it should happen at a set time whether I remember or not, I make it a scheduled task." } },
      { id: "ag-1-7", code: "1.7", title: "Label the Drawers", subtitle: "Notes and files AI can use", module: "a1_7", gate: {
        q: "What makes a folder of notes easy for an AI to use? Name two things you would do.",
        rubric: ["any two of: clear file and folder names", "plain, readable formats", "one place per project", "a short guide or index file that says what is where", "remove duplicates and stale versions"],
        hint1: "Imagine a new assistant on day one opening your folder.",
        hint2: "Names, structure, and a note that says \"start here\".",
        answer: "Give files and folders names that say what's inside, keep each project in one place in plain formats, and add a short \"start here\" note explaining where things are. Clear out duplicates so it doesn't read the wrong version." } },
    ] },
  { id: "market", section: 1, name: "The Lantern Market", topic: "Which tool for what", blurb: "Many stalls. A small basket.", tint: "#FF9FB0", pos: [68, 84], built: true,
    keeper: { id: "haggle", name: "Haggle", title: "the purse toad" },
    lessons: [
      { id: "ag-1-8", code: "1.8", title: "One Stall, One Light", subtitle: "Video, images, voice, music", module: "a1_8", gate: {
        q: "You want a 30-second video with a voice-over and music. Why isn't one chatbot the whole answer, and what would you use instead?",
        rubric: ["different media are made by different specialist tools (video, image, voice, music)", "you pick by the output you need", "you combine them, often with a general assistant writing the script and prompts"],
        hint1: "How many kinds of thing are in that video?",
        hint2: "Each stall sells one kind of light. Which stalls do you visit, and in what order?",
        answer: "Each medium has its own specialist tools, so I'd write the script with my assistant, make the shots in a video tool such as Higgsfield, the voice in a voice tool and the track in a music tool, then put them together." } },
      { id: "ag-1-9", code: "1.9", title: "The First Pass", subtitle: "Research, meetings, writing, slides, data", module: "a1_9", gate: {
        q: "Pick one work job from the lesson: research, meetings, writing, slides or data. What kind of tool fits, and what would you still check yourself?",
        rubric: ["names a job and a matching kind of tool", "says what it saves", "names a sensible check (sources in research, names and action items in meeting notes, numbers in data, facts and tone in writing and slides)"],
        hint1: "The tool does the first pass. What is the second pass?",
        hint2: "Where would a confident mistake hurt most in that job?",
        answer: "For research I'd use a tool that searches and cites sources, which saves the reading time, and I'd open the sources behind any claim I plan to repeat." } },
      { id: "ag-1-10", code: "1.10", title: "A Small Basket", subtitle: "Choosing tools without overpaying", module: "a1_10", gate: {
        q: "How do you choose a small set of AI tools without overpaying?",
        rubric: ["start from the jobs you really do each week, not from the tools", "one general assistant plus a specialist only where you need it", "try before paying, pay monthly, and drop overlap or anything unused"],
        hint1: "Start with your week, not the stalls.",
        hint2: "How many of your tools do the same thing? Which did you open this month?",
        answer: "List the jobs I do every week, cover most with one general assistant, add a specialist only for a job it can't do well, test on free or monthly plans, and cancel anything that overlaps or that I haven't used in a month." } },
    ] },
  { id: "mill", section: 2, name: "The Bead Mill", topic: "How a model reads and writes", blurb: "Words in, beads out, one string long.", tint: "#6FD3E8", pos: [50, 57.5], built: true,
    keeper: { id: "tally", name: "Tally", title: "the bead worm" },
    lessons: [
      { id: "ag-2-1", code: "2.1", title: "Beads on a String", subtitle: "Tokens, context windows, sampling", module: "a2_1", gate: {
        q: "Why can the same prompt give two different answers, and what happens when a conversation grows past the context window?",
        rubric: ["the model picks each next token from probabilities with some randomness (sampling), so output varies", "the context window is a fixed limit, measured in tokens, on what it can see at once", "what doesn't fit is not seen, so it is lost or must be cut or summarised"],
        hint1: "Two ideas: how the next bead is chosen, and how long the string is.",
        hint2: "It doesn't always take the likeliest bead. And the string has a fixed length.",
        answer: "The model chooses each next token by sampling from likely options, so the same prompt can come out differently. It can only see a fixed number of tokens at once, so when a conversation outgrows that window the earliest parts drop out of view." } },
      { id: "ag-2-2", code: "2.2", title: "Standing Orders", subtitle: "Prompts and system instructions", module: "a2_2", gate: {
        q: "What goes in the system instructions and what goes in your message? Why keep them apart?",
        rubric: ["system instructions hold the standing role, rules and background that apply to the whole conversation", "the message holds this one request", "keeping them apart gives steady behaviour without repeating yourself"],
        hint1: "One is said once and stays. One changes every turn.",
        hint2: "The foreman's standing orders versus today's job ticket.",
        answer: "System instructions set who the model is, the rules and the background for the whole conversation. My message is the specific task right now. Kept apart, it behaves the same way every turn and I only type what's new." } },
      { id: "ag-2-3", code: "2.3", title: "Poured Into a Mould", subtitle: "Structured output", module: "a2_3", gate: {
        q: "Why would an agent need the model to answer in a fixed shape instead of ordinary sentences?",
        rubric: ["the answer is read by a program, not a person", "code needs named fields in a predictable format (for example JSON matching a schema)", "it can then be checked and passed to the next step without guessing"],
        hint1: "Who reads the answer next?",
        hint2: "A machine downstream needs the same slots filled every time. What does the mould give it?",
        answer: "In an agent the next reader is code. A fixed shape, such as JSON with agreed fields, lets the program pick out each value reliably, check it, and hand it to the next step." } },
    ] },
  { id: "wells", section: 2, name: "The Echo Wells", topic: "How a model thinks", blurb: "Every well answers. Not every answer is water.", tint: "#B9A2F0", pos: [19, 64.5], built: true,
    keeper: { id: "plink", name: "Plink", title: "the echo newt" },
    lessons: [
      { id: "ag-2-4", code: "2.4", title: "Deep Wells, Shallow Wells", subtitle: "Reasoning models and choosing one", module: "a2_4", gate: {
        q: "When would you choose a reasoning model, and when is a faster, cheaper one the better choice?",
        rubric: ["reasoning models work through a problem before answering, which helps on hard multi-step tasks", "they cost more and are slower", "for simple, high-volume or time-sensitive jobs a smaller, faster model is the better choice. The choice depends on the task"],
        hint1: "Deep well or shallow well. What does each cost you?",
        hint2: "Think difficulty, speed and price. Which jobs deserve the wait?",
        answer: "I'd use a reasoning model for hard problems with several steps, like planning or tricky analysis, because it thinks before it answers. For simple or frequent jobs where speed and cost matter, a smaller fast model is the better pick." } },
      { id: "ag-2-5", code: "2.5", title: "The Dry Well", subtitle: "Why models make things up", module: "a2_5", gate: {
        q: "Why does a model sometimes state something false with full confidence, and what is one thing you can do about it?",
        rubric: ["it generates the most plausible continuation, it doesn't look facts up or know what it doesn't know", "so a gap gets filled with something that sounds right", "one mitigation: give it the source material or a search tool, ask for citations, allow \"I don't know\", or verify important claims"],
        hint1: "The well answers even when it's dry. Why?",
        hint2: "It is built to continue text plausibly, not to check truth. So what could you hand it, or ask of it?",
        answer: "A model produces the most likely-sounding text, and nothing in that process checks whether it's true, so when it lacks the fact it fills the gap fluently. I can give it the real source to work from, let it say it doesn't know, and check anything that matters." } },
    ] },
  { id: "wharf", section: 3, name: "Roundabout Wharf", topic: "Tools and the agent loop", blurb: "Reach, look, reach again.", tint: "#7FD6B0", pos: [48, 48], built: false, lessons: [] },
  { id: "loft", section: 4, name: "The Pigeonhole Loft", topic: "Knowledge and memory", blurb: "It can't hold everything, so it fetches.", tint: "#C9B28A", pos: [85, 59], built: false, lessons: [] },
  { id: "tack", section: 5, name: "The Tack House", topic: "The agent harness", blurb: "The reins are half the horse.", tint: "#D98C5F", pos: [61, 32], built: false, lessons: [] },
  { id: "stairs", section: 6, name: "Switchback Stairs", topic: "Workflows and planning", blurb: "Plan the climb, rest on the landings.", tint: "#9BD27A", pos: [23, 49], built: false, lessons: [] },
  { id: "bridge", section: 7, name: "Commonjoint Bridge", topic: "MCP, frameworks and multi-agent systems", blurb: "One fitting, many hands.", tint: "#8FB8F0", pos: [43, 23.5], built: false, lessons: [] },
  { id: "green", section: 8, name: "The Proving Green", topic: "Evaluation", blurb: "Show me, don't tell me.", tint: "#E8D36F", pos: [63, 20], built: false, lessons: [] },
  { id: "pass", section: 9, name: "Whisper Pass", topic: "Agent security", blurb: "Not every sign is from the road-keeper.", tint: "#FF7A8A", pos: [54, 15], built: false, lessons: [] },
  { id: "hall", section: 10, name: "Curtain Hall", topic: "Privacy and governance", blurb: "Some doors stay shut on purpose.", tint: "#A7A0C8", pos: [22, 17], built: false, lessons: [] },
  { id: "slipway", section: 11, name: "Slipway Yard", topic: "Shipping", blurb: "Off the blocks and into the tide.", tint: "#5FC6C0", pos: [47, 10.5], built: false, lessons: [] },
  { id: "dawnwatch", section: 12, name: "Dawnwatch Light", topic: "Running agents in production", blurb: "Keep the light till morning.", tint: "#FFE2A6", pos: [66, 5.5], built: false, lessons: [] },
];
