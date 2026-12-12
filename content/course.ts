/* The course: "How AI works, visually". Static content lives here; video
 * timings (chapters, script, classmate events) come from the rendered lesson
 * manifests in content/lessons/{id}.json and are merged in src/lib/course.ts.
 * Quiz questions and cards point at a chapter title (`ch`) so their clips stay
 * right when a video is re-rendered. */
import type { Speaker } from "@/lib/types";

export interface Q { id: string; q: string; options: string[]; answer: number; explain: string; concept: string; ch?: string; speaker?: Speaker }
export interface CardSrc { id: string; front: string; back: string; concept: string; ch?: string }
export interface RegionSrc {
  id: string; name: string; topic: string; lessonId: string; title: string; subtitle: string;
  intro: string; outro: string;
  boss: { name: string; title: string; taunt: string; questions: Q[] };
  badge: { id: string; name: string; desc: string };
  quiz: Q[]; cards: CardSrc[]; deepDive: string;
}

export const CONCEPTS: Record<string, { name: string; region: string }> = {
  vector: { name: "Vectors as arrows", region: "vector" },
  embedding: { name: "Embeddings", region: "vector" },
  cosine: { name: "Cosine similarity", region: "vector" },
  analogy: { name: "Vector arithmetic", region: "vector" },
  matrix: { name: "Matrices as transformations", region: "vector" },
  loss: { name: "Loss", region: "gradient" },
  gradient: { name: "Gradient", region: "gradient" },
  "learning-rate": { name: "Learning rate", region: "gradient" },
  sgd: { name: "Stochastic gradient descent", region: "gradient" },
  neuron: { name: "Neurons and weights", region: "neural" },
  relu: { name: "Activation functions", region: "neural" },
  forward: { name: "Forward pass", region: "neural" },
  backprop: { name: "Backpropagation", region: "neural" },
  tokens: { name: "Tokens", region: "attention" },
  attention: { name: "Attention", region: "attention" },
  qkv: { name: "Queries, keys, values", region: "attention" },
  softmax: { name: "Softmax", region: "attention" },
  "next-token": { name: "Next-word prediction", region: "attention" },
  noising: { name: "Forward noising", region: "diffusion" },
  denoiser: { name: "The denoiser", region: "diffusion" },
  sampling: { name: "Sampling from noise", region: "diffusion" },
  guidance: { name: "Text guidance", region: "diffusion" },
  "rl-loop": { name: "Agent, action, reward", region: "reward" },
  exploration: { name: "Explore vs exploit", region: "reward" },
  value: { name: "Value of a state", region: "reward" },
  rlhf: { name: "RLHF", region: "reward" },
  pipeline: { name: "How a chatbot answers", region: "blackbox" },
  training: { name: "Pretraining and fine-tuning", region: "blackbox" },
  hallucination: { name: "Hallucination", region: "blackbox" },
  interpretability: { name: "Interpretability", region: "blackbox" },
};

export const REGIONS: RegionSrc[] = [
  {
    id: "vector", name: "Vector Plains", topic: "Vectors and embeddings", lessonId: "vector-plains",
    title: "Everything Is an Arrow", subtitle: "Vector Plains · lesson 1",
    intro: "Wide grass, a long wind, and every blade points somewhere. Out here, traveller, the world gets turned into numbers. Walk with me.",
    outro: "You can see the arrows now, can't you? Words, pictures, people, all of them points on a plain. The mountains are next, and the fog is thick.",
    boss: {
      name: "The Compass Wraith", title: "Guardian of the Plains",
      taunt: "Arrows, arrows everywhere, and not one of you knows which way is close.",
      questions: [
        { id: "vb1", q: "“king” − “man” + “woman” lands near which word?", options: ["prince", "queen", "woman", "crown"], answer: 1, explain: "The man→woman direction is roughly the same everywhere, so adding it to king lands near queen.", concept: "analogy", ch: "Arithmetic on meaning" },
        { id: "vb2", q: "Two word vectors point in almost the same direction. What does that suggest?", options: ["They are spelled alike", "They are used in similar contexts", "They are opposites", "Nothing at all"], answer: 1, explain: "Direction encodes meaning learned from context, so a small angle means similar usage.", concept: "cosine", ch: "Similarity is an angle" },
        { id: "vb3", q: "A matrix applied to every arrow on the grid…", options: ["Deletes some of them", "Moves the whole space at once: stretch, turn, shear", "Only changes their colour", "Sorts them by length"], answer: 1, explain: "A matrix is a transformation of the entire space; every arrow moves together.", concept: "matrix", ch: "Matrices move space" },
      ],
    },
    badge: { id: "plainswalker", name: "Plainswalker", desc: "Cleared the Vector Plains" },
    quiz: [
      { id: "v1", q: "The list (3, 2) as an arrow means…", options: ["3 up, 2 right", "3 right, 2 up", "length 3, angle 2", "a point at 32"], answer: 1, explain: "First number is steps right, second is steps up.", concept: "vector", ch: "A list of numbers is an arrow" },
      { id: "v2", q: "Who decides where each word sits on the plain?", options: ["A linguist, by hand", "Training: words that show up in similar places drift together", "Alphabetical order", "Random, forever"], answer: 1, explain: "Positions start random and are learned from how words are used.", concept: "embedding", ch: "Words become points" },
      { id: "v3", q: "Why use the angle instead of the distance between arrows?", options: ["Angles are easier to type", "Length can reflect things like frequency; direction captures meaning", "Distance can't be computed", "Angles are always bigger"], answer: 1, explain: "Lyra's question: cosine similarity ignores length and compares direction.", concept: "cosine", ch: "Similarity is an angle" },
      { id: "v4", q: "Barnaby says: “Vector arithmetic means the machine truly understands royalty.” True?", options: ["True", "False: it's a useful pattern in the geometry, not proof of understanding"], answer: 1, explain: "The arithmetic works often, not always, and it reflects patterns in text, not a grasp of kings.", concept: "analogy", ch: "Arithmetic on meaning", speaker: "barnaby" },
    ],
    cards: [
      { id: "c-v1", front: "What is a vector, in two ways?", back: "A list of numbers, and an arrow in space. Same thing.", concept: "vector", ch: "A list of numbers is an arrow" },
      { id: "c-v2", front: "What is an embedding?", back: "A learned vector for a word (or image, or anything) where similar things end up nearby.", concept: "embedding", ch: "Words become points" },
      { id: "c-v3", front: "Cosine similarity compares…", back: "The angle between two vectors: direction, not length.", concept: "cosine", ch: "Similarity is an angle" },
      { id: "c-v4", front: "What does a matrix do to space?", back: "Transforms all of it at once: stretch, rotate, shear. Neural network layers are made of these.", concept: "matrix", ch: "Matrices move space" },
    ],
    deepDive: "Real embeddings have hundreds or thousands of dimensions. Cosine similarity is a·b / (|a||b|). Matrix multiplication is how a layer mixes every input number into every output number.",
  },
  {
    id: "gradient", name: "Gradient Mountains", topic: "Loss and gradient descent", lessonId: "gradient-mountains",
    title: "Rolling Downhill", subtitle: "Gradient Mountains · lesson 2",
    intro: "Mind your footing. You can't see the valley through this fog, but you can feel which way the ground tilts. That's all a machine has, too.",
    outro: "Downhill, step by step, through fog. That's how every model you'll meet learned anything at all. Into the forest now.",
    boss: {
      name: "Avalanche Ogre", title: "Lord of the Overshoot",
      taunt: "BIGGER STEPS! FASTER! Why crawl when you can LEAP?",
      questions: [
        { id: "gb1", q: "The learning rate is far too big. What happens?", options: ["Training is just faster", "Steps overshoot the valley and the loss can explode", "Nothing changes", "The model gets smaller"], answer: 1, explain: "Too-big steps jump past the bottom, bouncing higher each time.", concept: "learning-rate", ch: "Step size matters" },
        { id: "gb2", q: "The gradient tells you…", options: ["The answer", "Which way is uphill, and how steep", "How many layers to use", "The learning rate"], answer: 1, explain: "So you step the opposite way, downhill.", concept: "gradient", ch: "Feel the slope" },
        { id: "gb3", q: "Why can noisy mini-batch steps help?", options: ["They are always more accurate", "A little wobble can shake you out of a small dip", "They avoid computing a gradient", "They make the loss zero"], answer: 1, explain: "Noise lets the walker escape shallow local dips.", concept: "sgd", ch: "Bumpy mountains" },
      ],
    },
    badge: { id: "summit-reader", name: "Summit Reader", desc: "Cleared the Gradient Mountains" },
    quiz: [
      { id: "g1", q: "Loss is…", options: ["How long training takes", "A single number for how wrong the model is", "The number of weights", "The learning rate"], answer: 1, explain: "Low loss, good fit. Training means making it smaller.", concept: "loss", ch: "Wrong answers have a height" },
      { id: "g2", q: "The slope is positive. Which way do you step the weight?", options: ["Right (increase it)", "Left (decrease it)", "Stay put", "Random"], answer: 1, explain: "Positive slope means uphill to the right, so go left.", concept: "gradient", ch: "Feel the slope" },
      { id: "g3", q: "In w ← w − η·slope, what is η?", options: ["The loss", "The learning rate, the size of each step", "The gradient", "The number of steps"], answer: 1, explain: "η scales how far each step goes.", concept: "learning-rate", ch: "Take a step" },
      { id: "g4", q: "Barnaby says: “Learning rate one thousand! Bigger steps, faster learning, guaranteed!” True?", options: ["True", "False: too big and you overshoot, maybe diverge"], answer: 1, explain: "There's a sweet spot; too big explodes.", concept: "learning-rate", ch: "Step size matters", speaker: "barnaby" },
    ],
    cards: [
      { id: "c-g1", front: "What is loss?", back: "One number for how wrong the model is. Training pushes it down.", concept: "loss", ch: "Wrong answers have a height" },
      { id: "c-g2", front: "The gradient points…", back: "Uphill, the steepest way. Gradient descent steps the opposite way.", concept: "gradient", ch: "Feel the slope" },
      { id: "c-g3", front: "The update rule", back: "w ← w − η · ∂L/∂w: subtract the slope times the learning rate.", concept: "learning-rate", ch: "Take a step" },
      { id: "c-g4", front: "Why stochastic (mini-batch) gradient descent?", back: "Cheaper steps on small random batches, and the noise helps escape small dips.", concept: "sgd", ch: "Bumpy mountains" },
    ],
    deepDive: "With millions of weights, the gradient is a vector of partial derivatives, one per weight. Optimisers like Adam adapt the step size per weight, and learning-rate schedules shrink η over training.",
  },
  {
    id: "neural", name: "Neural Forest", topic: "Neural networks and backprop", lessonId: "neural-forest",
    title: "A Forest of Tiny Votes", subtitle: "Neural Forest · lesson 3",
    intro: "Every tree here is listening to the trees behind it. Alone, each one is simple. Together, they can learn almost any shape. Quietly now.",
    outro: "Votes, bends, layers, and blame passed backwards. That is a neural network, and you just walked through one. The Citadel's towers are ahead.",
    boss: {
      name: "The Tangle", title: "Root-Knot of the Forest",
      taunt: "Stack as many straight lines as you like, traveller. You will never bend.",
      questions: [
        { id: "nb1", q: "Why does a network need an activation like ReLU between layers?", options: ["To make it run faster", "Without a bend, stacked layers collapse into one straight line", "To store the data", "To pick the learning rate"], answer: 1, explain: "Linear on linear is still linear; the bend adds the power.", concept: "relu", ch: "Bend, then stack" },
        { id: "nb2", q: "Backprop computes…", options: ["The next input", "How much each weight contributed to the error, using the chain rule", "The training data", "The number of layers"], answer: 1, explain: "It passes blame backwards so each weight gets its gradient.", concept: "backprop", ch: "Backprop: passing the blame" },
        { id: "nb3", q: "In a forward pass, information flows…", options: ["Output to input", "Input to output, layer by layer", "Randomly", "Only through the first layer"], answer: 1, explain: "Inputs are weighted, summed, bent, and passed on.", concept: "forward", ch: "The forward pass" },
      ],
    },
    badge: { id: "forest-friend", name: "Forest Friend", desc: "Cleared the Neural Forest" },
    quiz: [
      { id: "n1", q: "A single neuron computes…", options: ["A random number", "A weighted sum of its inputs plus a bias, then a bend", "The loss", "A word"], answer: 1, explain: "Weights say how much each input counts.", concept: "neuron", ch: "A neuron is a tiny vote" },
      { id: "n2", q: "ReLU does what to a negative number?", options: ["Doubles it", "Turns it into zero", "Makes it positive", "Leaves it"], answer: 1, explain: "ReLU(x) = max(0, x): a hinge.", concept: "relu", ch: "Bend, then stack" },
      { id: "n3", q: "Kestrel asks if it's really like a brain. Best answer?", options: ["Exactly like a brain", "Loosely inspired; it's maths, not biology", "Nothing like anything", "It's a brain in a computer"], answer: 1, explain: "The name stuck, but artificial neurons are very simplified.", concept: "neuron", ch: "A neuron is a tiny vote", speaker: "kestrel" },
      { id: "n4", q: "Backprop uses which rule to pass blame through layers?", options: ["The golden rule", "The chain rule", "The learning rule", "Bayes' rule"], answer: 1, explain: "Multiply local slopes along the path.", concept: "backprop", ch: "Backprop: passing the blame" },
    ],
    cards: [
      { id: "c-n1", front: "What does a neuron compute?", back: "Weighted sum of inputs + bias, then an activation (bend).", concept: "neuron", ch: "A neuron is a tiny vote" },
      { id: "c-n2", front: "Why activations?", back: "Without bends, many layers equal one straight line. Bends let networks fit curves.", concept: "relu", ch: "Bend, then stack" },
      { id: "c-n3", front: "Forward pass", back: "Inputs flow through layers to produce an output (a guess).", concept: "forward", ch: "The forward pass" },
      { id: "c-n4", front: "Backprop", back: "Chain rule run backwards: how much each weight contributed to the error, which gives its gradient.", concept: "backprop", ch: "Backprop: passing the blame" },
    ],
    deepDive: "A layer is y = activation(Wx + b). Universal approximation says one wide hidden layer can fit any reasonable function, but deep networks do it far more efficiently. Autograd libraries build the chain rule for you.",
  },
  {
    id: "attention", name: "Attention Citadel", topic: "Transformers and attention", lessonId: "attention-citadel",
    title: "Where Should a Word Look?", subtitle: "Attention Citadel · lesson 4",
    intro: "The Citadel's libraries hold every sentence ever written. Inside, words whisper to each other, deciding who matters. Listen closely.",
    outro: "Every word asks, every word answers, layer after layer, and out comes the next word. That's the engine inside every chatbot. To the islands!",
    boss: {
      name: "The Scrambler", title: "Warden of the Unread",
      taunt: "Every word treated the same. No context. No looking back. Delicious confusion.",
      questions: [
        { id: "ab1", q: "In “The animal didn't cross the street because it was tired”, attention lets “it” look mostly at…", options: ["street", "animal", "because", "the"], answer: 1, explain: "Tired fits the animal; change tired to wide and attention shifts to street.", concept: "attention", ch: "Who should it look at?" },
        { id: "ab2", q: "Softmax turns raw scores into…", options: ["Words", "Weights that are positive and add up to 1", "Vectors", "Gradients"], answer: 1, explain: "So a word can split its attention, like a budget.", concept: "softmax", ch: "Query, key, value" },
        { id: "ab3", q: "A language model's output, at each step, is…", options: ["A full paragraph", "Probabilities for the next token", "A yes or no", "An image"], answer: 1, explain: "Pick one, append it, repeat.", concept: "next-token", ch: "Many heads, then a guess" },
      ],
    },
    badge: { id: "citadel-scribe", name: "Citadel Scribe", desc: "Cleared the Attention Citadel" },
    quiz: [
      { id: "a1", q: "Tokens are…", options: ["Always whole words", "Chunks of text (words or pieces of words) turned into vectors", "Letters only", "Sentences"], answer: 1, explain: "Each token gets its own embedding.", concept: "tokens", ch: "Words in a row" },
      { id: "a2", q: "In attention, a query is matched against…", options: ["Values", "Keys", "The loss", "The output"], answer: 1, explain: "Query·key gives a score; the score weights the values.", concept: "qkv", ch: "Query, key, value" },
      { id: "a3", q: "Why many attention heads?", options: ["Redundancy", "Each head can look for a different kind of relationship", "Speed only", "To make the model smaller"], answer: 1, explain: "One head may track pronouns, another grammar, another topic.", concept: "attention", ch: "Many heads, then a guess" },
      { id: "a4", q: "Barnaby says: “Just make it bigger and it'll understand everything!” Best response?", options: ["Correct", "Scale helps a lot, but data, training and alignment matter too, and size alone isn't understanding"], answer: 1, explain: "Bigger models got better, but not magic.", concept: "next-token", ch: "Many heads, then a guess", speaker: "barnaby" },
    ],
    cards: [
      { id: "c-a1", front: "What is attention?", back: "Each word scores every other word for relevance and mixes in their information by those weights.", concept: "attention", ch: "Who should it look at?" },
      { id: "c-a2", front: "Query, key, value", back: "Query: what I'm looking for. Key: what I contain. Value: what I'll hand over.", concept: "qkv", ch: "Query, key, value" },
      { id: "c-a3", front: "Softmax", back: "Turns scores into positive weights summing to 1.", concept: "softmax", ch: "Query, key, value" },
      { id: "c-a4", front: "How does a chatbot write?", back: "Predicts the next token's probabilities, picks one, appends it, repeats.", concept: "next-token", ch: "Many heads, then a guess" },
    ],
    deepDive: "Attention(Q,K,V) = softmax(QKᵀ/√d)V. The √d keeps scores from blowing up as vectors grow. Transformers stack attention with feed-forward layers, and positional information tells the model word order.",
  },
  {
    id: "diffusion", name: "Diffusion Isles", topic: "Image generation by denoising", lessonId: "diffusion-isles",
    title: "Pictures from Static", subtitle: "Diffusion Isles · lesson 5",
    intro: "The sea mist here is made of pictures that haven't happened yet. The islanders know a trick: they pull images out of pure noise.",
    outro: "Noise in, picture out, one careful step at a time, steered by words. Now, the Wastes. Bring water, and patience.",
    boss: {
      name: "The Static Serpent", title: "Coil of a Thousand Pixels",
      taunt: "Hssss. Every picture dissolves into me. None ever comes back.",
      questions: [
        { id: "db1", q: "What does the denoiser learn to do?", options: ["Add noise", "Predict the noise in a slightly noisy image, so it can be removed", "Draw from scratch in one step", "Search the internet"], answer: 1, explain: "Undo one small step of noise at a time.", concept: "denoiser", ch: "Learn to undo one step" },
        { id: "db2", q: "To make a brand new image, you start from…", options: ["A photo", "Pure random noise", "A blank white canvas", "The prompt text"], answer: 1, explain: "Then denoise step by step.", concept: "sampling", ch: "Pure noise to a new picture" },
        { id: "db3", q: "How does a prompt steer the picture?", options: ["It pastes photos together", "Its embedding guides each denoising step toward matching images", "It picks a stored image", "It doesn't"], answer: 1, explain: "Text guidance nudges every step.", concept: "guidance", ch: "Steering with words" },
      ],
    },
    badge: { id: "mist-diver", name: "Mist Diver", desc: "Cleared the Diffusion Isles" },
    quiz: [
      { id: "d1", q: "Forward noising does what to a training image?", options: ["Sharpens it", "Adds a little noise, many times, until it's pure static", "Crops it", "Colours it"], answer: 1, explain: "That gives training pairs for every noise level.", concept: "noising", ch: "From picture to noise" },
      { id: "d2", q: "Why add noise just to remove it?", options: ["For fun", "It makes a learnable task: undo a tiny step, repeated, builds a picture", "To hide the data", "It's a bug"], answer: 1, explain: "Pip's question: small steps are easy to learn.", concept: "noising", ch: "From picture to noise" },
      { id: "d3", q: "More denoising steps usually means…", options: ["Worse images", "Finer, slower generation", "No change", "Bigger files"], answer: 1, explain: "Brom's question: steps trade quality for time.", concept: "sampling", ch: "Pure noise to a new picture" },
      { id: "d4", q: "Barnaby says: “It's just cutting up existing photos into a collage!” True?", options: ["True", "False: it generates new pixels from noise, guided by learned patterns"], answer: 1, explain: "It learned the statistics of images, it doesn't paste stored ones.", concept: "guidance", ch: "Steering with words", speaker: "barnaby" },
    ],
    cards: [
      { id: "c-d1", front: "Forward diffusion", back: "Gradually add noise to an image until it's pure static.", concept: "noising", ch: "From picture to noise" },
      { id: "c-d2", front: "The denoiser", back: "A network that predicts the noise in a noisy image, so one step can be undone.", concept: "denoiser", ch: "Learn to undo one step" },
      { id: "c-d3", front: "Generating an image", back: "Start from pure noise; denoise step by step.", concept: "sampling", ch: "Pure noise to a new picture" },
      { id: "c-d4", front: "Text guidance", back: "The prompt's embedding steers every denoising step.", concept: "guidance", ch: "Steering with words" },
    ],
    deepDive: "Diffusion models often work in a compressed latent space (latent diffusion). Classifier-free guidance compares a prompted and an unprompted prediction and pushes further in the prompted direction.",
  },
  {
    id: "reward", name: "Reward Wastes", topic: "Reinforcement learning and RLHF", lessonId: "reward-wastes",
    title: "You Get What You Reward", subtitle: "Reward Wastes · lesson 6",
    intro: "No teacher out here, no answer key. Just you, a choice, and whatever the desert hands back. Learn from what happens.",
    outro: "Try, get rewarded, adjust, and be very careful what you reward. The storm ahead is the Black Box. Everything you've learned meets there.",
    boss: {
      name: "The Mirage King", title: "Sovereign of False Rewards",
      taunt: "Reward me for looking right, and I'll look right forever. Being right? Optional.",
      questions: [
        { id: "rb1", q: "An agent finds a loophole that scores reward without doing the task. This is…", options: ["Success", "Reward hacking: you get what you reward, not what you meant", "Exploration", "Backprop"], answer: 1, explain: "Kestrel's worry exactly.", concept: "rl-loop", ch: "Learning by doing" },
        { id: "rb2", q: "In RLHF, the reward comes from…", options: ["The loss", "A model trained on people's preferences between answers", "Random numbers", "The prompt"], answer: 1, explain: "People pick A or B; a reward model learns their taste.", concept: "rlhf", ch: "Rewards from people" },
        { id: "rb3", q: "The value of a square means…", options: ["Its colour", "How much reward you can expect from there onward", "Its size", "How many times you visited"], answer: 1, explain: "Values let the agent walk greedily toward the goal.", concept: "value", ch: "Learning a path" },
      ],
    },
    badge: { id: "dune-reader", name: "Dune Reader", desc: "Cleared the Reward Wastes" },
    quiz: [
      { id: "r1", q: "The RL loop is…", options: ["Input → output", "Agent acts, environment responds with a new state and a reward", "Loss → gradient", "Noise → picture"], answer: 1, explain: "Learning by doing.", concept: "rl-loop", ch: "Learning by doing" },
      { id: "r2", q: "Epsilon-greedy means…", options: ["Always pick the best so far", "Mostly pick the best so far, sometimes try something random", "Always random", "Never repeat"], answer: 1, explain: "Balance exploiting and exploring.", concept: "exploration", ch: "Explore or exploit?" },
      { id: "r3", q: "Why explore at all, if you already know a good chest?", options: ["You shouldn't", "A better one might exist that you've never tried", "To waste time", "Rules say so"], answer: 1, explain: "Pip's question: never exploring can lock you into second best.", concept: "exploration", ch: "Explore or exploit?" },
      { id: "r4", q: "Barnaby says: “After RLHF, it's always right, and it sounds so confident!” True?", options: ["True", "False: it learns what people prefer, which can include confident-sounding wrong answers"], answer: 1, explain: "Preference isn't truth.", concept: "rlhf", ch: "Rewards from people", speaker: "barnaby" },
    ],
    cards: [
      { id: "c-r1", front: "Reinforcement learning", back: "Learn by acting and getting rewards, with no answer key.", concept: "rl-loop", ch: "Learning by doing" },
      { id: "c-r2", front: "Explore vs exploit", back: "Use what you know, but sometimes try new things to find better options.", concept: "exploration", ch: "Explore or exploit?" },
      { id: "c-r3", front: "Value of a state", back: "Expected future reward from there. Follow rising value to the goal.", concept: "value", ch: "Learning a path" },
      { id: "c-r4", front: "RLHF", back: "People compare answers; a reward model learns their preferences; the model is tuned to score well on it.", concept: "rlhf", ch: "Rewards from people" },
    ],
    deepDive: "The Bellman equation: V(s) = max over actions of reward + γ·V(next state). PPO and DPO are common ways to tune language models from preferences; DPO skips the separate reward model.",
  },
  {
    id: "blackbox", name: "The Black Box", topic: "Putting it together: how chatbots work", lessonId: "black-box",
    title: "Opening the Black Box", subtitle: "The Black Box · lesson 7",
    intro: "Here it is. The storm that hid how the machines think. You've crossed every region to stand here. Let's open it together.",
    outro: "The fog never fully lifts. But you know the shape of what's inside now, and that's more than most. Well travelled, my friend.",
    boss: {
      name: "The Hollow Oracle", title: "Voice of the Black Box",
      taunt: "Ask me anything. I will always answer. Whether I am right… is your problem.",
      questions: [
        { id: "xb1", q: "Why do language models sometimes make things up?", options: ["They lie on purpose", "They were trained to continue text fluently, not to say “I don't know”", "A bug in the GPU", "They are reading the wrong website"], answer: 1, explain: "Fluent continuation is rewarded; honesty has to be trained in.", concept: "hallucination", ch: "Why it makes things up" },
        { id: "xb2", q: "Which order is right for training a chatbot?", options: ["RLHF, then pretraining", "Pretraining, then fine-tuning, then RLHF", "Fine-tuning only", "Interpretability, then pretraining"], answer: 1, explain: "Learn language broadly, then good answers, then preferences.", concept: "training", ch: "How it got that way" },
        { id: "xb3", q: "Interpretability researchers look for…", options: ["Bugs in the code", "Features: directions inside the model that match ideas", "Faster GPUs", "Training data"], answer: 1, explain: "Turn one up, and behaviour changes.", concept: "interpretability", ch: "Peeking inside" },
      ],
    },
    badge: { id: "fog-lifter", name: "Fog Lifter", desc: "Opened the Black Box" },
    quiz: [
      { id: "x1", q: "Put the chatbot pipeline in order:", options: ["Answer → tokens → vectors", "Tokens → vectors → attention layers → next-word odds", "Vectors → noise → picture", "Reward → loss → tokens"], answer: 1, explain: "Then one word is picked and it all runs again.", concept: "pipeline", ch: "Inside the box" },
      { id: "x2", q: "Is anyone “in there” thinking?", options: ["Yes, a little person", "No one is in there; it's computation building rich internal representations", "It's a copy of a human brain", "It's searching Google"], answer: 1, explain: "Pip's question; whether to call it thinking is a philosophical choice.", concept: "pipeline", ch: "Inside the box" },
      { id: "x3", q: "The best fix for hallucinations, for now:", options: ["Trust it more", "Ground answers in sources, check them, reward honest uncertainty", "Make it louder", "Ask it twice"], answer: 1, explain: "Trust, but verify.", concept: "hallucination", ch: "Why it makes things up" },
      { id: "x4", q: "Can we fully explain why a model says what it says?", options: ["Yes, completely", "Not yet: we can explain some features and circuits, not the whole machine", "It's impossible forever", "Only for small words"], answer: 1, explain: "Kestrel's question: interpretability is a key open problem.", concept: "interpretability", ch: "Peeking inside", speaker: "kestrel" },
    ],
    cards: [
      { id: "c-x1", front: "How does a chatbot answer?", back: "Tokens → vectors → attention layers → next-word odds; pick one, append, repeat.", concept: "pipeline", ch: "Inside the box" },
      { id: "c-x2", front: "Three training stages", back: "Pretraining on a huge library, fine-tuning on good answers, RLHF on preferences.", concept: "training", ch: "How it got that way" },
      { id: "c-x3", front: "Hallucination", back: "Fluent, confident, made-up output. Trained to continue text, not to know what it doesn't know.", concept: "hallucination", ch: "Why it makes things up" },
      { id: "c-x4", front: "Interpretability", back: "Finding features and circuits inside a model; turning a feature up changes behaviour.", concept: "interpretability", ch: "Peeking inside" },
    ],
    deepDive: "Sparse autoencoders split a model's activations into many interpretable features. Steering with a feature's direction shows it is causal. Retrieval-augmented generation grounds answers in documents to reduce hallucination.",
  },
];

export const PLACEMENT: Q[] = [
  { id: "p1", q: "Two word embeddings with a small angle between them are probably…", options: ["Unrelated", "Similar in meaning", "Opposite", "The same length"], answer: 1, explain: "Direction carries meaning.", concept: "cosine" },
  { id: "p2", q: "Gradient descent updates a weight by…", options: ["Adding the gradient", "Subtracting the gradient times a learning rate", "Setting it to zero", "Random guessing"], answer: 1, explain: "Step downhill.", concept: "gradient" },
  { id: "p3", q: "Without activation functions, a deep network is…", options: ["More powerful", "Equivalent to a single linear layer", "Faster to train", "Impossible to run"], answer: 1, explain: "Linear on linear is linear.", concept: "relu" },
  { id: "p4", q: "In a transformer, attention weights come from…", options: ["Query·key scores through softmax", "The learning rate", "Random dropout", "The loss"], answer: 0, explain: "softmax(QKᵀ/√d).", concept: "qkv" },
  { id: "p5", q: "A diffusion model generates an image by…", options: ["Retrieving a stored photo", "Denoising random noise step by step", "Drawing edges first", "Compressing a prompt"], answer: 1, explain: "Iterative denoising.", concept: "sampling" },
  { id: "p6", q: "RLHF stands for…", options: ["Recurrent Layer High Frequency", "Reinforcement Learning from Human Feedback", "Random Learning, Hard Features", "Reward Loss Heuristic Function"], answer: 1, explain: "People's preferences become rewards.", concept: "rlhf" },
  { id: "p7", q: "A model confidently cites a paper that doesn't exist. That's called…", options: ["Overfitting", "A hallucination", "A gradient", "Tokenisation"], answer: 1, explain: "Fluent but made up.", concept: "hallucination" },
];

export const STORY = {
  prologue: "A storm sits over the far east of the world. The old maps call it the Black Box. Machines speak from inside it, and nobody quite knows how. Old Quill, a wandering lorekeeper with too many opinions, has agreed to guide a small party across seven regions to find out. You're one of them.",
  finale: "You stand at the edge of the Black Box, and for the first time the fog parts enough to see the shape inside: numbers, slopes, layers, glances, noise, rewards. Not magic. Something stranger, and more interesting.",
};
