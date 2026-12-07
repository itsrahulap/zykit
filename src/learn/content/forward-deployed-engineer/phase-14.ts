import type { Topic } from "../../types/content";
import { md } from "../ai-engineering/md";

export const phase14Topics: Topic[] = [
  {
    id: "speech-recognition-fundamentals",
    title: "Speech recognition fundamentals",
    level: "beginner",
    description: "Voice AI: how a computer turns sound waves into text, and why accents, noise and vocabulary affect accuracy.",
    explanation: md(
      "**Speech recognition** (also called ASR, automatic speech recognition) turns recorded sound into text. A microphone captures air pressure changes as numbers called **samples**. A model reads those samples and predicts the words.",
      "Accuracy is usually measured with **word error rate (WER)**: the share of words that are wrong, missing or added compared with a correct transcript.",
      "- Noise, echo and bad microphones lower accuracy.\n- Accents and rare words (product names, medical terms) are harder.\n- Phone calls are low quality, so models tuned for them do better on calls.",
    ),
    analogy: "It is like a person writing down what they hear in a noisy cafe: clear speech is easy, mumbling and unfamiliar names cause mistakes.",
    examples: [
      {
        title: "Word error rate",
        code: `function wer(reference, hypothesis) {
  const r = reference.split(" ");
  const h = hypothesis.split(" ");
  const d = Array.from({ length: r.length + 1 }, (_, i) => [i, ...Array(h.length).fill(0)]);
  for (let j = 0; j <= h.length; j++) d[0][j] = j;
  for (let i = 1; i <= r.length; i++)
    for (let j = 1; j <= h.length; j++)
      d[i][j] = Math.min(d[i-1][j] + 1, d[i][j-1] + 1, d[i-1][j-1] + (r[i-1] === h[j-1] ? 0 : 1));
  return d[r.length][h.length] / r.length;
}
console.log(wer("book a table for two", "book a cable for two"));`,
        explanation: "One wrong word out of five gives a WER of 0.2.",
      },
    ],
    howItWorks: "Audio is cut into short frames, turned into features that describe the sound, and passed to a neural network. The network outputs the most likely words, often with a confidence score for each.",
    whyItExists: "Computers cannot use raw sound. Text is searchable, can be fed to an LLM and can be stored cheaply.",
    whenToUse: "Use it when users speak instead of type: call centers, voice assistants, meeting notes.",
    whenNotToUse: "Skip it when a button, form or typed input is faster and less error-prone, for example entering an account number.",
    commonMistakes: [
      "Testing only with clean studio audio, then being surprised by real phone-call quality.",
      "Trusting the transcript blindly instead of using confidence scores.",
      "Ignoring domain words such as product names that the model has never seen.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the wer function on three pairs of sentences you invent and note which kinds of errors raise the score most." },
      { difficulty: "Medium", prompt: "Record yourself saying 10 sentences with a laptop microphone, transcribe them with any speech-to-text tool, and compute the average WER." },
    ],
    interviewQuestions: [
      { question: "What is word error rate?", answer: "It is the number of substituted, deleted and inserted words divided by the number of words in the correct transcript. Lower is better." },
      { question: "Why might accuracy drop in production?", answer: "Real audio has noise, accents, crosstalk and phone compression that test samples often lack." },
    ],
    relatedTopics: ["speech-to-text", "audio-formats-and-codecs"],
    keywords: ["ASR", "WER", "speech recognition", "samples"],
  },
  {
    id: "speech-to-text",
    title: "Speech-to-text",
    level: "beginner",
    description: "Voice AI: using a speech-to-text service to get transcripts, in batch or live, and what to look for when choosing one.",
    explanation: md(
      "**Speech-to-text (STT)** is the service or model that does the transcription. You send audio, you get text back.",
      "There are two modes:",
      "- **Batch**: upload a finished file, wait, get the full transcript. Good for recordings.\n- **Streaming**: send audio in small chunks and get partial text as the person talks. Needed for live voice agents.",
      "Partial results are called **interim** results and can change. A **final** result is locked in once the engine is confident.",
    ),
    analogy: "Batch is handing a tape to a typist; streaming is a court stenographer typing while the person talks.",
    examples: [
      {
        title: "Sending a file to a transcription API",
        language: "bash",
        code: `curl -X POST https://api.example.com/v1/transcribe \\
  -H "Authorization: Bearer $STT_API_KEY" \\
  -F "audio=@call.wav" \\
  -F "language=en"`,
        explanation: "A typical batch call: a file goes up, JSON with the transcript comes back. The URL here is a placeholder.",
      },
    ],
    howItWorks: "In batch mode the service processes the whole file. In streaming mode you hold a connection open, push audio chunks, and receive interim and final text events. Many services also return word timestamps and confidence.",
    whyItExists: "Building your own accurate recognizer takes huge data and compute, so most teams call a hosted or open model.",
    whenToUse: "Use batch for recordings and analytics. Use streaming for anything interactive.",
    whenNotToUse: "Do not use cloud STT when audio is too sensitive to leave the customer network. Consider an on-premise model instead.",
    commonMistakes: [
      "Using batch mode for a live conversation and getting seconds of delay.",
      "Acting on interim results as if they were final.",
      "Not setting the language, which hurts accuracy.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Transcribe one short audio file with an STT service or open model and print the text." },
      { difficulty: "Medium", prompt: "Write a function that takes a list of interim and final events and returns only the final text joined in order." },
    ],
    interviewQuestions: [
      { question: "Batch vs streaming STT?", answer: "Batch transcribes a whole file after the fact. Streaming returns text while audio is still arriving, which live agents need." },
      { question: "What is an interim result?", answer: "A temporary guess that may change as more audio arrives. Only final results should trigger actions." },
    ],
    relatedTopics: ["speech-recognition-fundamentals", "streaming-audio"],
    keywords: ["STT", "transcription", "streaming", "interim results"],
  },
  {
    id: "text-to-speech",
    title: "Text-to-speech",
    level: "beginner",
    description: "Voice AI: turning text into spoken audio, choosing voices, and why streaming the audio matters for speed.",
    explanation: md(
      "**Text-to-speech (TTS)** turns text into audio. In a voice agent it is the last step: the LLM writes a reply and TTS speaks it.",
      "- Pick a voice that fits the brand and language.\n- Use **streaming TTS** so audio starts playing before the whole sentence is generated.\n- Text must be prepared: numbers, dates and abbreviations often need to be written out so they are read correctly.",
    ),
    analogy: "It is a voice actor reading your script aloud on demand.",
    examples: [
      {
        title: "Making text easier to speak",
        code: `function prepareForSpeech(text) {
  return text
    .replace(/\\$(\\d+)/g, "$1 dollars")
    .replace(/\\bDr\\./g, "Doctor");
}
console.log(prepareForSpeech("Dr. Lee owes $50"));`,
        explanation: "Small clean-up steps stop the voice from reading symbols awkwardly.",
      },
    ],
    howItWorks: "The model converts text to sound features and then to audio samples. Streaming services send audio in chunks as they are produced so playback can begin quickly.",
    whyItExists: "A voice agent has to answer in sound, and recorded clips cannot cover every reply.",
    whenToUse: "Use it for dynamic replies, such as reading back an order status.",
    whenNotToUse: "For fixed phrases that never change, such as a legal greeting, pre-recorded audio is cheaper, faster and consistent.",
    commonMistakes: [
      "Waiting for the full audio file before playing, which adds delay.",
      "Sending long paragraphs; spoken replies should be short.",
      "Not testing how names, numbers and acronyms are pronounced.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Extend prepareForSpeech to turn percent signs into the word percent, and test it on three sentences." },
      { difficulty: "Medium", prompt: "Use any TTS service or the browser speechSynthesis API to speak five replies and note which ones sound wrong." },
    ],
    interviewQuestions: [
      { question: "Why stream TTS audio?", answer: "Playback can start after the first chunk, so the user hears the answer sooner." },
      { question: "When use recorded audio over TTS?", answer: "For fixed, important phrases where consistency and low cost matter." },
    ],
    relatedTopics: ["voice-agent-latency", "streaming-llm-responses"],
    keywords: ["TTS", "voice", "speech synthesis", "streaming"],
  },
  {
    id: "audio-formats-and-codecs",
    title: "Audio formats and codecs",
    level: "beginner",
    description: "Voice AI: sample rate, bit depth, channels and codecs, and why phone audio differs from web audio.",
    explanation: md(
      "Digital audio is described by a few numbers:",
      "- **Sample rate**: samples per second. Phone calls use 8 kHz; wideband voice commonly uses 16 kHz.\n- **Bit depth**: size of each sample, often 16 bits.\n- **Channels**: mono (1) or stereo (2). Voice is usually mono.",
      "**PCM** is raw, uncompressed audio. A **codec** compresses and decompresses it. **mu-law** is common on US phone lines. **Opus** is common in WebRTC. Always check that the sample rate and format you send match what the STT service expects.",
    ),
    analogy: "A codec is like zipping a file: smaller to ship, but both sides must agree on the format to open it.",
    examples: [
      {
        title: "Size of raw audio",
        code: `function pcmBytesPerSecond(sampleRate, bitDepth, channels) {
  return sampleRate * (bitDepth / 8) * channels;
}
console.log(pcmBytesPerSecond(16000, 16, 1));
console.log(pcmBytesPerSecond(8000, 8, 1));`,
        explanation: "16 kHz 16-bit mono is 32000 bytes per second; 8 kHz 8-bit mono is 8000.",
      },
    ],
    howItWorks: "A converter reads audio in one format and writes another. Tools such as ffmpeg change sample rate, channel count and codec. A mismatch usually sounds like fast, slow or noisy audio.",
    whyItExists: "Different systems (phone networks, browsers, files) chose different formats for bandwidth and quality reasons.",
    whenToUse: "Think about formats whenever audio crosses a boundary, such as from a phone provider to an STT service.",
    whenNotToUse: "No need to hand-tune codecs when your platform already handles conversion for you.",
    commonMistakes: [
      "Sending 8 kHz phone audio while telling the service it is 16 kHz.",
      "Sending stereo audio when the service expects mono.",
      "Compressing audio heavily before transcription, which lowers accuracy.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Compute the bytes per minute for 16 kHz, 16-bit, mono audio using the example function." },
      { difficulty: "Medium", prompt: "Use ffmpeg to convert a stereo 44.1 kHz file into 16 kHz mono PCM WAV, then check the file size change." },
    ],
    interviewQuestions: [
      { question: "Why is phone audio hard for STT?", answer: "It is narrowband (8 kHz) and compressed, so it holds less detail than studio audio." },
      { question: "What is a codec?", answer: "Software that compresses and decompresses audio. Both sides must use the same one." },
    ],
    relatedTopics: ["streaming-audio", "telephony-integrations"],
    keywords: ["sample rate", "PCM", "codec", "Opus", "mu-law"],
  },
  {
    id: "streaming-audio",
    title: "Streaming audio",
    level: "beginner",
    description: "Voice AI: sending and receiving audio in small chunks instead of whole files, and how chunk size affects delay.",
    explanation: md(
      "**Streaming audio** means sending sound in small pieces (often 20 to 100 ms each) as it is captured, rather than as one finished file.",
      "- Smaller chunks mean lower delay but more messages.\n- Larger chunks are easier to send but add lag.\n- The receiver may need a small **buffer** to smooth out uneven arrival times.",
    ),
    analogy: "It is like a live video call versus mailing a video tape.",
    examples: [
      {
        title: "Cutting audio into chunks",
        code: `function* chunks(buffer, sampleRate, ms) {
  const bytes = (sampleRate * 2 * ms) / 1000;
  for (let i = 0; i < buffer.length; i += bytes) {
    yield buffer.subarray(i, i + bytes);
  }
}
const audio = new Uint8Array(32000);
console.log([...chunks(audio, 16000, 100)].length);`,
        explanation: "One second of 16 kHz 16-bit audio splits into ten 100 ms chunks.",
      },
    ],
    howItWorks: "The sender captures audio, slices it into chunks and writes them to a connection (WebSocket or WebRTC). The receiver reads chunks in order and processes each as it arrives.",
    whyItExists: "Waiting for a full recording would make conversation impossible.",
    whenToUse: "Use it for live calls, live captions and voice agents.",
    whenNotToUse: "For recorded files, a simple upload is easier and often cheaper.",
    commonMistakes: [
      "Using huge chunks and wondering why the agent feels slow.",
      "Not handling out-of-order or missing chunks.",
      "Letting the buffer grow without limit when the receiver is slow.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change the chunk length to 20 ms and print how many chunks one second produces." },
      { difficulty: "Medium", prompt: "Write a queue that holds at most 50 chunks and drops the oldest one when full." },
    ],
    interviewQuestions: [
      { question: "What is the trade-off in chunk size?", answer: "Small chunks lower delay but add overhead. Large chunks reduce overhead but add lag." },
      { question: "Why bound a buffer?", answer: "An unbounded buffer can eat memory and add more and more delay if the consumer falls behind." },
    ],
    relatedTopics: ["websocket-audio-streaming", "webrtc-fundamentals"],
    keywords: ["chunks", "buffer", "streaming", "latency"],
  },
  {
    id: "voice-activity-detection",
    title: "Voice activity detection",
    level: "beginner",
    description: "Voice AI: detecting when someone is speaking versus silence or noise, so you only process real speech.",
    explanation: md(
      "**Voice activity detection (VAD)** decides, frame by frame, whether audio contains speech. It tells you when the user starts and stops talking.",
      "- It saves cost by not sending silence to STT.\n- It helps find the end of a sentence.\n- A threshold sets how sensitive it is: too low picks up noise, too high clips quiet speakers.",
    ),
    analogy: "It is a doorman who only opens the door when someone actually walks up.",
    examples: [
      {
        title: "A simple energy-based detector",
        code: `function isSpeech(samples, threshold) {
  let sum = 0;
  for (const s of samples) sum += s * s;
  return Math.sqrt(sum / samples.length) > threshold;
}
console.log(isSpeech([0.01, -0.02, 0.01], 0.1));
console.log(isSpeech([0.5, -0.6, 0.4], 0.1));`,
        explanation: "It measures loudness (RMS). Real systems use trained models because loudness alone confuses noise with speech.",
      },
    ],
    howItWorks: "The audio is split into short frames. A model or rule scores each frame. A short hangover time (a few hundred ms) keeps the detector on through tiny pauses so words are not cut off.",
    whyItExists: "Streaming silence wastes money and bandwidth, and agents need to know when a person has finished speaking.",
    whenToUse: "Use it in nearly every live voice pipeline.",
    whenNotToUse: "If the channel already sends speech-only segments, a second VAD adds little.",
    commonMistakes: [
      "Setting one threshold and never testing in noisy places.",
      "No hangover time, so the end of words is clipped.",
      "Confusing VAD (is someone talking) with speaker detection (who is talking).",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run isSpeech on made-up arrays of quiet and loud samples and adjust the threshold." },
      { difficulty: "Medium", prompt: "Add a hangover: keep returning true for 5 frames after the last speech frame." },
    ],
    interviewQuestions: [
      { question: "What does VAD do?", answer: "It marks which parts of an audio stream contain speech, so silence and noise can be ignored." },
      { question: "Why add a hangover?", answer: "It avoids cutting off words at short pauses." },
    ],
    relatedTopics: ["conversational-turn-detection", "speaker-detection"],
    keywords: ["VAD", "silence", "threshold", "speech detection"],
  },
  {
    id: "speaker-detection",
    title: "Speaker detection",
    level: "beginner",
    description: "Voice AI: working out who is speaking in a recording, called speaker diarization, and where it fails.",
    explanation: md(
      "**Speaker detection**, usually called **diarization**, labels each part of a recording with who spoke: Speaker 1, Speaker 2, and so on.",
      "- It does not know real names; it only separates voices.\n- It struggles with overlapping speech and short utterances.\n- On calls, separate channels (agent on one, customer on the other) are more reliable than guessing from a mixed track.",
    ),
    analogy: "It is like color-coding a meeting transcript by person without knowing their names.",
    examples: [
      {
        title: "Grouping transcript segments by speaker",
        code: `const segments = [
  { speaker: "A", text: "Hello" },
  { speaker: "B", text: "Hi, I need help" },
  { speaker: "A", text: "Sure" },
];
const bySpeaker = {};
for (const s of segments) (bySpeaker[s.speaker] ||= []).push(s.text);
console.log(bySpeaker);`,
        explanation: "Services return labeled segments like these; grouping them lets you analyze each side.",
      },
    ],
    howItWorks: "A model turns short stretches of voice into numeric fingerprints and clusters similar ones. Each cluster becomes a speaker label.",
    whyItExists: "Transcripts without speakers are hard to read, and analytics such as talk time need to know who said what.",
    whenToUse: "Use it for meeting notes and call analytics when you only have one mixed audio track.",
    whenNotToUse: "If you already have one channel per speaker, use the channels instead.",
    commonMistakes: [
      "Treating speaker labels as identities.",
      "Expecting good results with heavy crosstalk.",
      "Not recording agent and customer on separate channels when you could.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Using the segments example, compute the number of segments per speaker." },
      { difficulty: "Medium", prompt: "Given segments with start and end times in seconds, compute each speaker's total talk time." },
    ],
    interviewQuestions: [
      { question: "What is diarization?", answer: "Splitting audio into segments and labeling which speaker produced each one." },
      { question: "Why prefer separate channels?", answer: "They remove the guesswork, so labels are exact." },
    ],
    relatedTopics: ["voice-activity-detection", "voice-observability"],
    keywords: ["diarization", "speaker labels", "call analytics"],
  },
  {
    id: "webrtc-fundamentals",
    title: "WebRTC fundamentals",
    level: "beginner",
    description: "Voice AI: browser technology for low-delay audio and video between peers, and the pieces that make it work.",
    explanation: md(
      "**WebRTC** lets browsers and apps send audio, video and data directly with very low delay.",
      "- **Signaling**: a separate channel (often a WebSocket) used to swap connection details. WebRTC does not define it.\n- **STUN/TURN servers**: STUN helps find your public address; TURN relays media when a direct path is blocked.\n- Audio is usually encoded with **Opus** and sent over UDP, which favors speed over perfect delivery.",
    ),
    analogy: "Signaling is exchanging phone numbers; WebRTC is the call itself.",
    examples: [
      {
        title: "Capturing microphone audio in a browser",
        code: `async function startMic() {
  const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
  const pc = new RTCPeerConnection({ iceServers: [{ urls: "stun:stun.l.google.com:19302" }] });
  stream.getTracks().forEach((track) => pc.addTrack(track, stream));
  return pc;
}`,
        explanation: "This captures the mic and attaches it to a connection. A real app still needs signaling to complete the call.",
      },
    ],
    howItWorks: "Peers exchange an offer and answer (describing formats) and network candidates through signaling. Once a path is found, encrypted media flows directly or via TURN.",
    whyItExists: "Plain TCP-based streaming adds delay when packets are lost. Voice prefers a late-free stream with small gaps.",
    whenToUse: "Use it for browser or mobile voice with tight latency needs.",
    whenNotToUse: "For server-to-server audio, a simple WebSocket is usually easier.",
    commonMistakes: [
      "Skipping a TURN server and failing for users behind strict firewalls.",
      "Forgetting that you must build signaling yourself.",
      "Not asking for microphone permission or handling a denial.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Call getUserMedia in a small page and log the audio track label." },
      { difficulty: "Medium", prompt: "Create two RTCPeerConnections on one page and connect them by passing offer and answer in code." },
    ],
    interviewQuestions: [
      { question: "Why is TURN needed?", answer: "Some networks block direct peer paths, so TURN relays the media." },
      { question: "Why UDP for voice?", answer: "A late packet is useless in a live call, so it is better to skip it than wait for a resend." },
    ],
    relatedTopics: ["websocket-audio-streaming", "telephony-integrations"],
    keywords: ["WebRTC", "STUN", "TURN", "Opus", "signaling"],
  },
  {
    id: "websocket-audio-streaming",
    title: "WebSocket audio streaming",
    level: "beginner",
    description: "Voice AI: using a WebSocket to stream audio to and from a server, the common choice for voice agent backends.",
    explanation: md(
      "A **WebSocket** is a long-lived two-way connection over TCP. Both sides can send messages at any time, which suits streaming audio chunks one way and transcripts or reply audio the other way.",
      "- Messages are sent in order and are not lost, but a slow network can cause delay.\n- Audio is usually sent as binary frames; control messages as JSON text.\n- Many phone providers and STT or TTS services offer WebSocket APIs.",
    ),
    analogy: "It is a phone line that stays open, so either side can speak without redialing.",
    examples: [
      {
        title: "Server that receives audio chunks",
        code: `import { WebSocketServer } from "ws";
const wss = new WebSocketServer({ port: 8080 });
wss.on("connection", (socket) => {
  socket.on("message", (data, isBinary) => {
    if (isBinary) console.log("audio chunk", data.length);
    else console.log("control", data.toString());
  });
  socket.on("close", () => console.log("call ended"));
});`,
        explanation: "Binary frames carry audio; text frames carry control messages. Uses the ws package.",
      },
    ],
    howItWorks: "The client opens an HTTP request that upgrades to a WebSocket. After that, both sides push messages. The app must handle close events and reconnects.",
    whyItExists: "HTTP request and response is too slow and one-directional for live audio.",
    whenToUse: "Use it between your server and telephony, STT, TTS or a web client.",
    whenNotToUse: "For browser-to-browser calls with very strict latency, WebRTC handles packet loss better.",
    commonMistakes: [
      "Not handling disconnects, leaving calls half-open.",
      "Ignoring backpressure when the receiver is slower than the sender.",
      "Sending audio as base64 JSON when binary frames are available.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the server and connect with a small client that sends five binary messages." },
      { difficulty: "Medium", prompt: "Add a heartbeat: ping every 15 seconds and close connections that do not answer." },
    ],
    interviewQuestions: [
      { question: "WebSocket vs WebRTC for voice?", answer: "WebSockets are simpler and good for server pipelines. WebRTC gives lower delay and better loss handling for browsers." },
      { question: "What is backpressure?", answer: "A signal that the receiver cannot keep up, so the sender should slow down or drop data." },
    ],
    relatedTopics: ["streaming-audio", "webrtc-fundamentals"],
    keywords: ["WebSocket", "binary frames", "backpressure", "streaming"],
  },
  {
    id: "speech-interruption-handling",
    title: "Speech interruption handling",
    level: "beginner",
    description: "Voice AI: what the agent does when a person talks over it, often called barge-in.",
    explanation: md(
      "**Barge-in** is when the user speaks while the agent is still talking. A natural agent stops quickly and listens.",
      "- Detect user speech with VAD while TTS is playing.\n- Stop audio playback and clear any queued audio.\n- Cancel the in-progress LLM and TTS work.\n- Remember what the agent managed to say, so the conversation stays consistent.",
    ),
    analogy: "When you talk over a friend, they stop mid-sentence and let you in.",
    examples: [
      {
        title: "Stopping playback on barge-in",
        code: `const session = { speaking: true, queue: ["Your order", "will arrive", "on Friday"] };
function onUserSpeech() {
  if (!session.speaking) return;
  session.queue.length = 0;
  session.speaking = false;
  console.log("agent stopped");
}
onUserSpeech();`,
        explanation: "Clearing the queue is the key step. Otherwise old audio plays after the user starts talking.",
      },
    ],
    howItWorks: "A listener watches the incoming audio. On speech, it signals the pipeline to flush output audio and abort pending generation. Short noises such as a cough should not trigger it, so many systems require a minimum speech length.",
    whyItExists: "Agents that talk over people feel rude and waste time.",
    whenToUse: "Use it in any conversational voice agent.",
    whenNotToUse: "Turn it off for messages that must be heard in full, such as a legal disclosure.",
    commonMistakes: [
      "Letting the agent's own voice echo back and trigger the interruption.",
      "Not cancelling the LLM request, so it keeps spending tokens.",
      "Reacting to every tiny noise.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a minimum speech duration of 300 ms before onUserSpeech is allowed to stop playback." },
      { difficulty: "Medium", prompt: "Track which words were actually spoken before the interruption and store the truncated text in the history." },
    ],
    interviewQuestions: [
      { question: "What must be cancelled on barge-in?", answer: "Audio playback and queued audio, plus pending LLM and TTS work." },
      { question: "How do you avoid false interruptions?", answer: "Use echo cancellation and require a minimum speech length." },
    ],
    relatedTopics: ["voice-activity-detection", "conversational-turn-detection"],
    keywords: ["barge-in", "interruption", "echo cancellation"],
  },
  {
    id: "conversational-turn-detection",
    title: "Conversational turn detection",
    level: "beginner",
    description: "Voice AI: deciding when the user has finished their turn so the agent can reply, without cutting them off or waiting too long.",
    explanation: md(
      "**Turn detection** decides when it is the agent's turn to speak. Silence alone is a weak signal: people pause to think, and a short pause may not mean they are done.",
      "- A fixed silence timeout is simple but trades speed for interruptions.\n- Smarter systems also look at the words: \"My number is...\" is clearly unfinished.\n- Some models are trained to predict end of turn from audio and text.",
    ),
    analogy: "A good listener waits for you to finish your thought, not just for you to take a breath.",
    examples: [
      {
        title: "Silence timer with an unfinished-sentence check",
        code: `function isTurnOver(text, silenceMs) {
  const unfinished = /(and|but|my number is|uh|um)$/i.test(text.trim());
  const limit = unfinished ? 1500 : 600;
  return silenceMs >= limit;
}
console.log(isTurnOver("I want to book", 700));
console.log(isTurnOver("My number is", 700));`,
        explanation: "The first returns true; the second keeps waiting because the sentence sounds unfinished.",
      },
    ],
    howItWorks: "The system combines VAD, a silence timer and sometimes a language model signal. When the combined evidence passes a threshold, the turn ends and the LLM is called.",
    whyItExists: "Cutting people off is annoying, and long delays feel broken.",
    whenToUse: "Tune it for every voice agent, and per use case: spelling numbers needs more patience than yes or no.",
    whenNotToUse: "Push-to-talk interfaces do not need it because the user marks the turn.",
    commonMistakes: [
      "Using one timeout for every question type.",
      "Setting it so short that the agent keeps interrupting.",
      "Never reviewing real calls to tune the value.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Test isTurnOver with five phrases and different silence values." },
      { difficulty: "Medium", prompt: "Make the silence limit depend on the question the agent just asked: short for yes or no, long for phone numbers." },
    ],
    interviewQuestions: [
      { question: "Why is silence alone not enough?", answer: "People pause mid-thought, so a fixed timeout either cuts them off or adds delay." },
      { question: "How can the content help?", answer: "Unfinished phrases suggest waiting longer; complete answers suggest replying quickly." },
    ],
    relatedTopics: ["voice-activity-detection", "speech-interruption-handling"],
    keywords: ["turn detection", "endpointing", "silence timeout"],
  },
  {
    id: "voice-agent-latency",
    title: "Voice-agent latency",
    level: "beginner",
    description: "Voice AI: where delay comes from in a voice agent and how to measure and reduce it.",
    explanation: md(
      "In a voice agent, the user hears nothing until every step is done. The delay between the user stopping and the agent starting is the main quality signal.",
      "- **Pieces**: end-of-turn detection, STT, LLM first token, TTS first audio, network.\n- Measure **time to first audio**, not only total time.\n- Look at **p95** (the delay 95 percent of calls stay under), because slow outliers are what users remember.",
    ),
    analogy: "It is the awkward pause on a phone call before the other person answers.",
    examples: [
      {
        title: "Timing each stage",
        code: `const marks = {};
const stamp = (name) => (marks[name] = Date.now());
stamp("turnEnded");
setTimeout(() => stamp("sttDone"), 120);
setTimeout(() => stamp("llmFirstToken"), 450);
setTimeout(() => {
  stamp("firstAudio");
  console.log("total ms", marks.firstAudio - marks.turnEnded);
}, 600);`,
        explanation: "Recording a timestamp per stage shows which one to optimize first.",
      },
    ],
    howItWorks: "Add the stages up. Reduce by streaming everything (STT, LLM, TTS), starting TTS on the first sentence, keeping connections warm, running servers near users and using a smaller model when it is good enough.",
    whyItExists: "People expect a reply within roughly a second in conversation. Longer pauses feel broken.",
    whenToUse: "Measure from day one and track it per call.",
    whenNotToUse: "Do not sacrifice correctness for speed on high-stakes actions; a filler phrase can cover the wait.",
    commonMistakes: [
      "Looking only at the average and ignoring slow outliers.",
      "Waiting for the full LLM reply before starting TTS.",
      "Opening new connections for every call instead of reusing them.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the timing example and print the duration of each stage." },
      { difficulty: "Medium", prompt: "Collect 100 simulated latencies with random values and compute the p50 and p95." },
    ],
    interviewQuestions: [
      { question: "How do you reduce voice latency?", answer: "Stream every stage, start TTS early, keep connections warm, pick nearby regions and use faster models." },
      { question: "Why p95 over average?", answer: "The slowest calls drive user frustration, and averages hide them." },
    ],
    relatedTopics: ["streaming-llm-responses", "voice-observability"],
    keywords: ["latency", "time to first audio", "p95"],
  },
  {
    id: "streaming-llm-responses",
    title: "Streaming LLM responses",
    level: "beginner",
    description: "Voice AI: receiving LLM output token by token and passing complete sentences to TTS as soon as they are ready.",
    explanation: md(
      "Most LLM APIs can **stream**: they send the reply a few tokens at a time instead of all at once. For voice, you do not wait for the whole reply.",
      "- Collect tokens until a sentence ends.\n- Send that sentence to TTS right away.\n- Keep going while the first sentence is already playing.",
    ),
    analogy: "It is like a speaker reading each sentence as it is being written.",
    examples: [
      {
        title: "Splitting a token stream into sentences",
        code: `async function* sentences(tokens) {
  let buffer = "";
  for await (const token of tokens) {
    buffer += token;
    const match = buffer.match(/^(.*?[.!?])\\s+(.*)$/s);
    if (match) {
      yield match[1];
      buffer = match[2];
    }
  }
  if (buffer.trim()) yield buffer.trim();
}
async function* fake() { for (const t of ["Hi ", "there. ", "How ", "can I ", "help?"]) yield t; }
(async () => { for await (const s of sentences(fake())) console.log("TTS:", s); })();`,
        explanation: "Each finished sentence can go to TTS while the model keeps writing.",
      },
    ],
    howItWorks: "The server sends events, usually over server-sent events or a WebSocket. Your code reads each event, adds the text to a buffer and flushes on sentence boundaries. On interruption, abort the request.",
    whyItExists: "Full replies take seconds. Streaming lets speech start after the first sentence.",
    whenToUse: "Use it for any live voice or chat interface.",
    whenNotToUse: "For background jobs where only the final answer matters, a normal request is simpler.",
    commonMistakes: [
      "Sending single tokens to TTS, which sounds choppy.",
      "Splitting on every period, including abbreviations such as Dr.",
      "Not aborting the stream when the user interrupts.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Run the example and add one more sentence to the fake stream." },
      { difficulty: "Medium", prompt: "Handle an AbortSignal so the generator stops when it is aborted." },
    ],
    interviewQuestions: [
      { question: "Why stream in a voice agent?", answer: "TTS can start after the first sentence instead of waiting for the full reply." },
      { question: "What should happen on barge-in?", answer: "Abort the stream so no more tokens are generated or paid for." },
    ],
    relatedTopics: ["voice-agent-latency", "text-to-speech"],
    keywords: ["streaming", "tokens", "sentence buffering"],
  },
  {
    id: "telephony-integrations",
    title: "Telephony integrations",
    level: "beginner",
    description: "Voice AI: connecting a voice agent to the phone network through providers and SIP, including inbound and outbound calls.",
    explanation: md(
      "To use real phone numbers, you connect through a **telephony provider** (a company that sells numbers and call routing). The provider handles the phone network; your server handles the conversation.",
      "- **PSTN** is the traditional phone network.\n- **SIP** is a standard protocol for starting and ending calls over the internet.\n- Providers send webhooks for events (incoming call) and often a WebSocket with the live audio.\n- Phone audio is narrowband, usually 8 kHz.",
    ),
    analogy: "The provider is the post office; your server is the person answering the letters.",
    examples: [
      {
        title: "Answering an incoming call webhook",
        code: `import http from "node:http";
http.createServer((req, res) => {
  res.setHeader("Content-Type", "application/json");
  res.end(JSON.stringify({ action: "stream", url: "wss://example.com/audio" }));
}).listen(3000);`,
        explanation: "Providers differ in format. This is a sketch of the idea: tell the provider where to stream the call audio.",
      },
    ],
    howItWorks: "A call arrives at the provider, which calls your webhook. You reply with instructions, such as streaming audio to your WebSocket. Your agent listens, thinks and sends audio back. Hang-up events end the session.",
    whyItExists: "Many customers still reach businesses by phone, and building carrier connections yourself is impractical.",
    whenToUse: "Use it for call-center automation, appointment lines and outbound reminders.",
    whenNotToUse: "If users are already in your app or website, in-browser voice avoids phone costs and low audio quality.",
    commonMistakes: [
      "Not verifying that webhooks truly come from the provider.",
      "Forgetting 8 kHz audio when configuring STT.",
      "Ignoring local calling rules and consent laws for outbound calls.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "List the events a provider sends for one call (ringing, answered, ended) and what your server does on each." },
      { difficulty: "Medium", prompt: "Write a webhook handler that checks a shared secret header before accepting the request." },
    ],
    interviewQuestions: [
      { question: "What is SIP?", answer: "A protocol to set up and end calls over IP networks." },
      { question: "How do you secure a call webhook?", answer: "Verify the provider's signature or shared secret, and reject anything else." },
    ],
    relatedTopics: ["call-state-management", "audio-formats-and-codecs"],
    keywords: ["SIP", "PSTN", "webhook", "telephony"],
  },
  {
    id: "call-state-management",
    title: "Call state management",
    level: "beginner",
    description: "Voice AI: tracking where each call is, from ringing to hang-up, and keeping per-call data safe and cleaned up.",
    explanation: md(
      "Every call has a **state**: ringing, connected, speaking, listening, transferring, ended. Your server must track it for each call separately.",
      "- Store per-call data (history, caller details, timers) keyed by a call id.\n- Define allowed transitions so you cannot, for example, speak after hang-up.\n- Clean up when the call ends or the connection drops.",
    ),
    analogy: "It is the status board in a call center showing which line is in which stage.",
    examples: [
      {
        title: "A small state machine",
        code: `const transitions = {
  ringing: ["connected", "ended"],
  connected: ["transferring", "ended"],
  transferring: ["ended"],
  ended: [],
};
function move(call, next) {
  if (!transitions[call.state].includes(next)) throw new Error(call.state + " -> " + next);
  call.state = next;
}
const call = { id: "c1", state: "ringing" };
move(call, "connected");
move(call, "ended");
console.log(call);`,
        explanation: "Illegal moves throw, which catches bugs early.",
      },
    ],
    howItWorks: "Keep a map from call id to call object. Update it on events from the provider and the agent. Persist anything you need after the call; remove the rest on end.",
    whyItExists: "Calls are long-lived and concurrent. Without clear state, data mixes between callers and resources leak.",
    whenToUse: "Use it as soon as you handle more than one call or any transfer.",
    whenNotToUse: "A one-off demo with a single call does not need a formal state machine.",
    commonMistakes: [
      "Storing call data in global variables shared across calls.",
      "Not removing finished calls from memory.",
      "Losing state on restart without a way to recover active calls.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a speaking state and the allowed moves to the transitions map." },
      { difficulty: "Medium", prompt: "Store calls in a Map and delete each one 10 seconds after it reaches ended." },
    ],
    interviewQuestions: [
      { question: "Why model call state explicitly?", answer: "It prevents invalid actions and makes bugs and cleanup much easier to handle." },
      { question: "What happens on server restart?", answer: "In-memory state is lost, so store critical state externally if calls must survive restarts." },
    ],
    relatedTopics: ["telephony-integrations", "call-failure-recovery"],
    keywords: ["state machine", "call id", "session"],
  },
  {
    id: "call-recording-and-consent",
    title: "Call recording and consent",
    level: "beginner",
    description: "Voice AI: recording calls responsibly, telling callers, and handling stored audio and transcripts safely.",
    explanation: md(
      "Many places require telling callers that a call is recorded, and some require every party to agree. Rules vary by country and region, so confirm them with the customer's legal team.",
      "- Play a clear notice at the start and record the consent decision.\n- Do not record if the caller declines, or offer another path.\n- Treat recordings and transcripts as sensitive data: restrict access, encrypt them and delete them on a schedule.",
    ),
    analogy: "It is the \"this call may be recorded\" message, but with proof you played it.",
    examples: [
      {
        title: "Recording only after consent",
        code: `function startRecording(call) {
  if (!call.consent) return false;
  call.recording = true;
  return true;
}
console.log(startRecording({ consent: false }));
console.log(startRecording({ consent: true }));`,
        explanation: "Recording is gated on stored consent, not assumed.",
      },
    ],
    howItWorks: "Play the notice, listen for a yes or no or a keypress, store the answer with a timestamp and call id, and only then enable recording. Apply a retention period and remove personal data where possible.",
    whyItExists: "Recordings help quality and disputes, but they hold personal information and create legal duties.",
    whenToUse: "Record when there is a clear business need such as training or compliance.",
    whenNotToUse: "Do not record when you do not need it or when consent is missing.",
    commonMistakes: [
      "Assuming one rule applies everywhere.",
      "Keeping recordings forever.",
      "Sending sensitive audio to third-party tools without checking the contract.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Write the consent notice you would play for a customer service line in under 20 words." },
      { difficulty: "Medium", prompt: "Extend startRecording to save a consent record with call id and timestamp, and add a function that deletes recordings older than 30 days." },
    ],
    interviewQuestions: [
      { question: "What should you do before recording?", answer: "Tell the caller, get consent where required and store proof of it." },
      { question: "How do you protect recordings?", answer: "Limit access, encrypt them, and delete them after a defined retention period." },
    ],
    relatedTopics: ["telephony-integrations", "voice-observability"],
    keywords: ["consent", "recording", "privacy", "retention"],
  },
  {
    id: "voice-agent-testing",
    title: "Voice-agent testing",
    level: "beginner",
    description: "Voice AI: testing voice agents with scripted calls, recorded audio and checks on transcripts, actions and timing.",
    explanation: md(
      "Voice agents are hard to test by hand because conversations vary. Build repeatable tests at several levels.",
      "- **Text-level**: feed transcripts into the agent logic and check replies and tool calls.\n- **Audio-level**: play recorded or synthetic audio through STT to catch recognition issues.\n- **Call-level**: place scripted test calls and check outcomes and latency.\n- Include noise, accents, interruptions and silence in test data.",
    ),
    analogy: "It is a driving test with scripted routes, including bad weather.",
    examples: [
      {
        title: "A scripted conversation test",
        code: `function agent(text) {
  if (/cancel/i.test(text)) return { reply: "Okay, cancelling.", action: "cancel_order" };
  return { reply: "Sorry, can you repeat that?", action: null };
}
const cases = [
  { input: "I want to cancel my order", action: "cancel_order" },
  { input: "mumble mumble", action: null },
];
for (const c of cases) {
  const out = agent(c.input);
  console.log(out.action === c.action ? "pass" : "FAIL", c.input);
}`,
        explanation: "Test cases pair an input with the expected action, not only the exact words.",
      },
    ],
    howItWorks: "Collect real call samples, remove personal data, and save them as fixtures. Run them in CI and compare results. Track accuracy, task completion and latency over time.",
    whyItExists: "Without tests, every prompt or model change risks breaking calls in ways nobody notices until customers complain.",
    whenToUse: "Use them before every release and when changing models or prompts.",
    whenNotToUse: "Do not try to match exact wording; check meaning and actions instead.",
    commonMistakes: [
      "Testing only the happy path.",
      "Using only clean audio.",
      "Checking exact phrases, which breaks whenever the model words things differently.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add three more cases to the example, including one with a typo." },
      { difficulty: "Medium", prompt: "Add a latency check that fails a case if a simulated reply takes longer than 1500 ms." },
    ],
    interviewQuestions: [
      { question: "What do you assert in a voice test?", answer: "The right action was taken, key facts were present, and timing stayed within limits, not exact wording." },
      { question: "How do you get good test data?", answer: "Use anonymized real calls plus synthetic cases for noise and edge conditions." },
    ],
    relatedTopics: ["voice-observability", "call-failure-recovery"],
    keywords: ["testing", "fixtures", "regression", "scripted calls"],
  },
  {
    id: "human-escalation",
    title: "Human escalation",
    level: "beginner",
    description: "Voice AI: handing a call from the agent to a person at the right moment, with context.",
    explanation: md(
      "**Escalation** means transferring the caller to a human. A good agent knows its limits.",
      "- Triggers: the caller asks for a person, the agent fails repeatedly, strong frustration, or a sensitive topic.\n- Pass context (who the caller is, what they want, what was tried) so they do not repeat themselves.\n- Always have a fallback if no human is free, such as a callback.",
    ),
    analogy: "It is a shop assistant saying \"let me get my manager\" and briefing the manager first.",
    examples: [
      {
        title: "Deciding to escalate",
        code: `function shouldEscalate(call) {
  return call.askedForHuman || call.failedAttempts >= 2 || call.topic === "complaint";
}
console.log(shouldEscalate({ failedAttempts: 2, topic: "billing" }));
console.log(shouldEscalate({ failedAttempts: 0, topic: "billing" }));`,
        explanation: "Simple rules are a good start and easy to explain to customers.",
      },
    ],
    howItWorks: "When a trigger fires, the agent says a short handoff message, creates a summary, and transfers the call or creates a callback. The human sees the summary.",
    whyItExists: "No agent handles everything, and a stuck caller is worse than a short wait.",
    whenToUse: "Build it in from the start for any customer-facing voice agent.",
    whenNotToUse: "Do not use escalation to hide a weak agent; track escalation reasons and fix the common ones.",
    commonMistakes: [
      "Making callers jump through hoops before reaching a person.",
      "Transferring without any context.",
      "No plan for when nobody is available.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Add a rule that escalates if the caller says the word manager." },
      { difficulty: "Medium", prompt: "Write a function that builds a three-line handoff summary from a call object." },
    ],
    interviewQuestions: [
      { question: "When should an agent escalate?", answer: "When asked, when it keeps failing, on sensitive topics or strong frustration." },
      { question: "What should a handoff include?", answer: "Caller identity, the goal, what was tried and the current status." },
    ],
    relatedTopics: ["call-state-management", "call-failure-recovery"],
    keywords: ["escalation", "handoff", "transfer", "fallback"],
  },
  {
    id: "call-failure-recovery",
    title: "Call failure recovery",
    level: "beginner",
    description: "Voice AI: handling dropped connections, provider errors and timeouts so the caller is not left in silence.",
    explanation: md(
      "Calls fail in many ways: the network drops, STT or LLM times out, a tool call errors. Plan each case.",
      "- Set **timeouts** on every external call.\n- **Retry** quickly for transient errors, but only a few times.\n- Use **fallbacks**: a simpler reply, another provider, or a human.\n- Never leave silence: say something such as \"One moment, please.\"",
    ),
    analogy: "It is a pilot with a checklist for every engine problem, not one big panic button.",
    examples: [
      {
        title: "Timeout with a spoken fallback",
        code: `function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("timeout")), ms)),
  ]);
}
async function getReply() {
  try {
    return await withTimeout(new Promise((r) => setTimeout(() => r("Your order shipped."), 3000)), 1000);
  } catch {
    return "Sorry, I am having trouble. Let me connect you to someone.";
  }
}
getReply().then(console.log);`,
        explanation: "A slow dependency triggers a fallback message instead of silence.",
      },
    ],
    howItWorks: "Wrap each step in a timeout and error handler. Log what failed. Choose between retry, fallback and escalation based on the error type.",
    whyItExists: "Dependencies fail often enough that failure is normal, and voice leaves no room for loading spinners.",
    whenToUse: "Design it before launch and test it by simulating failures.",
    whenNotToUse: "Do not retry actions that are not safe to repeat, such as charging a card, without an idempotency key.",
    commonMistakes: [
      "Retrying forever and keeping the caller waiting.",
      "Silent failures with no log or spoken message.",
      "Retrying non-repeatable actions.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Change the example timeout to 5000 ms and see which path runs." },
      { difficulty: "Medium", prompt: "Add up to two retries with a 200 ms delay before falling back, and log each attempt." },
    ],
    interviewQuestions: [
      { question: "What should happen when the LLM times out mid-call?", answer: "Say a short holding or apology message, retry once if safe, then fall back or escalate." },
      { question: "Why be careful with retries?", answer: "Repeating an action can duplicate side effects like payments unless it is idempotent." },
    ],
    relatedTopics: ["human-escalation", "call-state-management"],
    keywords: ["timeouts", "retries", "fallback", "resilience"],
  },
  {
    id: "voice-observability",
    title: "Voice observability",
    level: "beginner",
    description: "Voice AI: logging, metrics and traces that let you see what happened on a call and spot problems early.",
    explanation: md(
      "**Observability** means you can tell what your system did from the data it records.",
      "- **Logs**: events per call (state changes, errors, tool calls), tagged with a call id.\n- **Metrics**: latency percentiles, WER samples, escalation rate, task completion, error rate.\n- **Traces**: the timeline of one call across STT, LLM and TTS.\n- Redact personal data from logs.",
    ),
    analogy: "It is the black box recorder and dashboard of a plane.",
    examples: [
      {
        title: "Structured per-call logging",
        code: `function logEvent(callId, event, data = {}) {
  console.log(JSON.stringify({ time: new Date().toISOString(), callId, event, ...data }));
}
logEvent("c1", "stt_final", { ms: 130 });
logEvent("c1", "tool_call", { name: "lookup_order", ok: true });`,
        explanation: "One JSON object per line is easy to search and chart, and the call id ties events together.",
      },
    ],
    howItWorks: "Emit structured events from each stage, ship them to a log or metrics tool, and build dashboards and alerts on top, for example alert when p95 latency or error rate crosses a limit.",
    whyItExists: "Voice problems are hard to reproduce. Without data you are guessing.",
    whenToUse: "Add it from the first version.",
    whenNotToUse: "Do not log raw audio or full personal details unless you have a clear need and protection.",
    commonMistakes: [
      "Logs without a call id.",
      "Logging sensitive data in plain text.",
      "Watching averages only.",
    ],
    exercises: [
      { difficulty: "Easy", prompt: "Log five events for one fake call and filter them by call id." },
      { difficulty: "Medium", prompt: "Read the log lines and compute p95 for the ms field." },
    ],
    interviewQuestions: [
      { question: "What three signals make up observability?", answer: "Logs, metrics and traces." },
      { question: "What do you track for a voice agent?", answer: "Latency percentiles, error and escalation rates, task completion and sampled transcript accuracy." },
    ],
    relatedTopics: ["voice-agent-latency", "voice-agent-testing"],
    keywords: ["logs", "metrics", "traces", "monitoring"],
  },
];
