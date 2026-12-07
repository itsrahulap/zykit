import type { Topic } from "../../types/content";

export const phase14Topics: Topic[] = [
  {
    "id": "speech-recognition-fundamentals",
    "title": "Speech recognition fundamentals",
    "level": "beginner",
    "description": "Voice AI: how a computer turns sound waves into text, and why accents, noise and vocabulary affect accuracy.",
    "explanation": "**Speech recognition** (ASR, automatic speech recognition) turns audio into text. A microphone measures air pressure thousands of times per second; each measurement is a **sample**. A model reads the stream of samples and predicts the most likely words.\n\nThe standard accuracy metric is **word error rate (WER)**: (substitutions + deletions + insertions) / words in the reference transcript. Substitution means a wrong word, deletion a missing word, insertion an extra word. WER can exceed 100% because insertions are not capped. It is only meaningful against a human-checked reference, and only after both sides are normalized the same way (case, punctuation, how numbers are written).\n\nThe mental model: the model is a probabilistic guesser. It scores candidate word sequences by how well they match the sound **and** how plausible they are as language. That is why it fixes mumbled words in common phrases but fails on things it has rarely seen: product names, medical terms, account numbers, strong accents, code-switching between languages.\n\nAccuracy depends on more than the model. Audio quality (noise, echo, distance from the microphone, phone-line compression), speaker (accent, speed, overlapping talkers) and domain vocabulary all move WER. Many providers offer **custom vocabulary** or keyword boosting to bias the model toward your terms; the exact features vary by provider.\n\n**What actually goes wrong in production**\n\n- **Demo audio vs real audio**: a model scores 5% WER on clean headset recordings and 25% on 8 kHz call audio with background noise. Fix: build a test set from real customer audio (with consent), segment results by channel, accent and noise, and report WER per segment, not one average.\n- **Critical tokens are wrong**: overall WER looks fine, but order numbers, names and amounts are misheard. Fix: measure accuracy on those entities separately, read values back to the caller for confirmation, and use custom vocabulary.\n- **Misleading metric**: two vendors differ only because one writes \"3 p.m.\" and the other \"three pm\". Fix: normalize both reference and output the same way before computing WER, and keep the normalizer in version control.",
    "analogy": "It is like a person writing down what they hear in a noisy cafe: clear speech is easy, while mumbling and unfamiliar names cause mistakes no matter how good their ears are.",
    "examples": [
      {
        "title": "Word error rate from scratch",
        "code": "def wer(reference, hypothesis):\n    ref, hyp = reference.split(), hypothesis.split()\n    prev = list(range(len(hyp) + 1))\n    for i, r in enumerate(ref, 1):\n        cur = [i]\n        for j, h in enumerate(hyp, 1):\n            cost = 0 if r == h else 1\n            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost))\n        prev = cur\n    return prev[-1] / len(ref)\n\nref = \"please cancel order four five six\"\nhyp = \"please cancel the order for five six\"\nprint(round(wer(ref, hyp), 3))\nprint(wer(ref, ref))",
        "language": "python",
        "explanation": "Runs as is. WER is word-level edit distance divided by reference length. Here the engine heard \"the\" (insertion) and \"for\" instead of \"four\" (substitution): 2 errors in 6 words, so 0.333.",
        "walkthrough": [
          {
            "code": "ref, hyp = reference.split(), hypothesis.split()",
            "explanation": "Compare words, not characters. The reference is the human-checked truth."
          },
          {
            "code": "cost = 0 if r == h else 1",
            "explanation": "Matching words are free; a mismatch costs one substitution."
          },
          {
            "code": "min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + cost)",
            "explanation": "Cheapest of deletion, insertion or substitution/match. This is Levenshtein distance over words."
          },
          {
            "code": "return prev[-1] / len(ref)",
            "explanation": "Total edits divided by reference length gives WER. Perfect output gives 0.0."
          }
        ]
      },
      {
        "title": "Failure case: normalization and degenerate WER",
        "code": "import re\n\ndef wer(reference, hypothesis):\n    ref, hyp = reference.split(), hypothesis.split()\n    prev = list(range(len(hyp) + 1))\n    for i, r in enumerate(ref, 1):\n        cur = [i]\n        for j, h in enumerate(hyp, 1):\n            cur.append(min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (r != h)))\n        prev = cur\n    return prev[-1] / len(ref)\n\ndef normalize(text):\n    return re.sub(r\"[^a-z0-9 ]\", \"\", text.lower().replace(\"-\", \" \"))\n\nref = \"Call Dr. Smith at 3 p.m., okay?\"\nhyp = \"call dr smith at 3 pm okay\"\nprint(\"raw\", round(wer(ref, hyp), 2))\nprint(\"normalized\", round(wer(normalize(ref), normalize(hyp)), 2))\nprint(\"noise\", wer(\"yes\", \"uh yes um that is right\"))",
        "language": "python",
        "explanation": "Runs as is. The raw comparison reports 0.71 even though a human would call the transcript correct; after normalizing both sides it is 0.0. The last line shows WER above 1.0 (5.0) when the engine adds filler words to a one-word reference."
      }
    ],
    "howItWorks": "1. Capture and digitize: audio becomes PCM samples at a fixed sample rate.\n2. Feature extraction: samples are cut into short overlapping windows (commonly tens of milliseconds) and turned into spectral features, or the network learns its own features from the waveform.\n3. Acoustic and language modelling: a neural network scores sounds and likely word sequences together; a decoder picks the best path.\n4. Post-processing: punctuation, casing, number formatting and optional custom vocabulary produce the readable transcript.\n5. Output: text with timestamps and confidence, which you evaluate with WER against a reference.",
    "whyItExists": "Typing is slow and impossible while driving, on a phone call or when hands are busy, and call centers hold huge amounts of untranscribed audio. ASR makes speech searchable, analyzable and usable as input for software. The alternative, human transcription, is accurate but slow and costly at volume.",
    "whenToUse": "Use ASR for voice agents, call analytics, meeting notes, captions and voice search, where an imperfect transcript is still valuable. Pair it with confirmation steps wherever one wrong word has a real cost.",
    "whenNotToUse": "Do not trust raw ASR for legal, medical or compliance records without human review, and do not rely on it alone for exact identifiers; use DTMF keypad entry, a spelled-out confirmation or a lookup instead. For very noisy or multi-speaker audio, fix capture first (better microphones, separate channels) before blaming the model.",
    "commonMistakes": [
      "Quoting one overall WER from clean test audio and expecting it to hold on live phone calls.",
      "Comparing vendors without normalizing text the same way, so formatting differences look like accuracy differences.",
      "Ignoring entity accuracy: a transcript can have low WER and still get every account number wrong.",
      "Testing only with your own accent and voice instead of the real customer population.",
      "Treating confidence scores as probabilities without calibrating them on your own data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Take the reference 'send two tickets to Boston' and the output 'send to tickets Boston'. Count substitutions, deletions and insertions by hand, compute WER, then explain why the same score can hide very different business impact."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the WER function to also return counts of substitutions, deletions and insertions by backtracking through the table. Check it on three hand-made pairs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a small WER report script that reads pairs of reference/hypothesis lines, normalizes them, and prints WER overall and per tag (for example 'phone', 'headset', 'accent-A') from a CSV."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed empty references, all-filler hypotheses, numbers written as digits vs words, and mixed case. Document which cases give misleading or undefined WER and add guards or normalization rules."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page evaluation plan for a customer's ASR: where to get consented real audio, how many samples per segment, the normalizer rules, the entity-accuracy metric, and the pass/fail threshold you will agree with the customer."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is word error rate and what are its limits?",
        "answer": "WER is (substitutions + deletions + insertions) divided by the number of words in a reference transcript. It treats all words equally, so a missed 'the' costs the same as a wrong account number, it can exceed 100%, and it depends on how both texts are normalized. Use it for comparison, and add entity-level metrics for what matters to the business."
      },
      {
        "question": "Why does the same model do worse on phone calls than on a podcast?",
        "answer": "Phone audio is commonly 8 kHz and heavily compressed, so high-frequency detail is gone, and calls add background noise and echo. Models trained mostly on wideband audio see a different distribution. Use a telephony-tuned model or setting where the provider offers one, and test on real call audio."
      },
      {
        "question": "A customer says 'the transcription is bad'. What do you do first?",
        "answer": "Get concrete samples and a reference for them, then separate causes: audio quality, accent, vocabulary, or wrong audio settings such as sample rate. Measure WER and entity accuracy per segment before changing anything. Often the fix is capture or configuration, not a different model."
      },
      {
        "question": "How would you handle names and IDs that ASR keeps getting wrong?",
        "answer": "Reduce reliance on recognition: add custom vocabulary or boosting, constrain to a known list when possible (match against customer names in the CRM), have the agent read the value back for confirmation, and offer keypad entry for numbers. Each step trades a little friction for much higher reliability."
      },
      {
        "question": "How do you choose between two ASR vendors?",
        "answer": "Build a representative, consented test set, normalize outputs identically, and compare WER per segment plus entity accuracy, latency (especially for streaming) and cost. Also check language coverage, data-retention terms and custom-vocabulary support. Pick on your own data, not on published benchmarks."
      },
      {
        "question": "Can you trust confidence scores to decide when to ask the caller to repeat?",
        "answer": "Only after calibrating them on your own data: plot confidence against actual correctness and set a threshold from that curve. Scores vary by provider and are not guaranteed to be probabilities. A calibrated threshold lets the agent reprompt on low-confidence entities and move on otherwise."
      }
    ],
    "relatedTopics": [
      "speech-to-text",
      "audio-formats-and-codecs",
      "voice-activity-detection",
      "voice-agent-testing"
    ],
    "keywords": [
      "ASR",
      "WER",
      "word error rate",
      "transcription",
      "custom vocabulary",
      "accuracy",
      "normalization"
    ]
  },
  {
    "id": "speech-to-text",
    "title": "Speech-to-text",
    "level": "beginner",
    "description": "Voice AI: using a speech-to-text service to get transcripts, in batch or live, and what to look for when choosing one.",
    "explanation": "**Speech-to-text (STT)** is the service or model that performs ASR behind an API: you send audio, you get text back. \n\nThere are two modes. **Batch** (pre-recorded): upload a finished file, wait, receive the whole transcript, often with speaker labels and timestamps. Cheapest per hour and most accurate because the model sees the full context. **Streaming**: keep a connection open (commonly a WebSocket), send audio in small chunks (for example 20 to 100 ms), and receive results as the person talks. Required for live voice agents and captions.\n\nStreaming returns two kinds of messages. **Interim** (partial) results are the engine's current best guess and can be rewritten as more audio arrives. **Final** results are committed for a segment and will not change. Many providers also send an **endpoint** signal when they believe the speaker stopped. Message shapes and field names vary by provider, so isolate them behind your own small event type.\n\nWhat to compare when choosing: accuracy on your audio, streaming latency (time from speech to final text), language and accent coverage, custom vocabulary, diarization (who spoke), telephony support (8 kHz mulaw input), pricing model, rate and concurrency limits, and data-retention and training-use terms.\n\n**What actually goes wrong in production**\n\n- **Out-of-order or duplicate messages after a reconnect**: the UI shows repeated or reverted text. Fix: key each segment by id and revision, ignore stale revisions and anything for an already-final segment.\n- **Connection drops mid-call**: the stream silently dies and the agent hears nothing. Fix: detect closed sockets and missing keepalive, reconnect with backoff, buffer a few seconds of audio to replay, and fall back to a reprompt.\n- **Rate and concurrency limits at peak**: new calls get rejected. Fix: load-test to expected peak concurrency, request quota ahead of launch, queue or degrade gracefully, and alert on rejection rates.",
    "analogy": "Batch is handing a tape to a typist and collecting the pages later; streaming is a court stenographer typing while the person talks, sometimes correcting the last word.",
    "examples": [
      {
        "title": "Committing final results, replacing interim ones",
        "code": "function createTranscript() {\n  const finals = [];\n  let interim = \"\";\n  return {\n    onEvent(event) {\n      if (event.isFinal) {\n        finals.push(event.text);\n        interim = \"\";\n      } else {\n        interim = event.text;\n      }\n    },\n    text() {\n      return [...finals, interim].filter(Boolean).join(\" \");\n    },\n  };\n}\n\nconst transcript = createTranscript();\nconst events = [\n  { text: \"I want to\", isFinal: false },\n  { text: \"I want to cancel\", isFinal: false },\n  { text: \"I want to cancel my order\", isFinal: true },\n  { text: \"it was\", isFinal: false },\n];\nfor (const event of events) {\n  transcript.onEvent(event);\n  console.log(transcript.text());\n}",
        "explanation": "Runs with node. Only finals are kept permanently; the interim text is overwritten by each new partial and cleared when a final arrives. The live view is finals plus the current interim.",
        "walkthrough": [
          {
            "code": "const finals = [];\n  let interim = \"\";",
            "explanation": "Two pieces of state: committed text that never changes, and one volatile partial."
          },
          {
            "code": "if (event.isFinal) {\n  finals.push(event.text);\n  interim = \"\";",
            "explanation": "A final locks the segment in and discards the partial it replaces."
          },
          {
            "code": "interim = event.text;",
            "explanation": "A partial overwrites the previous partial; it is never appended, since each partial restates the whole segment so far."
          },
          {
            "code": "[...finals, interim].filter(Boolean).join(\" \")",
            "explanation": "What the user should see now: committed text plus the guess in progress."
          }
        ]
      },
      {
        "title": "Failure case: stale, duplicate and out-of-order messages",
        "code": "function createSegmentStore() {\n  const segments = new Map();\n  return {\n    apply({ id, revision, text, isFinal }) {\n      const current = segments.get(id);\n      if (current && current.isFinal) return \"ignored: already final\";\n      if (current && revision <= current.revision) return \"ignored: stale\";\n      segments.set(id, { revision, text, isFinal });\n      return \"applied\";\n    },\n    text() {\n      return [...segments.entries()]\n        .sort((a, b) => a[0] - b[0])\n        .map(([, s]) => s.text)\n        .join(\" \");\n    },\n  };\n}\n\nconst store = createSegmentStore();\nconst incoming = [\n  { id: 1, revision: 2, text: \"book a table\", isFinal: false },\n  { id: 1, revision: 1, text: \"book a\", isFinal: false },\n  { id: 1, revision: 3, text: \"book a table for two\", isFinal: true },\n  { id: 1, revision: 3, text: \"book a table for two\", isFinal: true },\n  { id: 2, revision: 1, text: \"tonight\", isFinal: false },\n];\nfor (const message of incoming) console.log(store.apply(message));\nconsole.log(store.text());",
        "explanation": "Runs with node. Each segment has an id and a revision. A late older revision is ignored, a duplicate final after the first is ignored, and the final text is assembled in segment order. Real providers differ in how they identify segments, so adapt the key to the one you use."
      }
    ],
    "howItWorks": "1. Open a session with config: language, sample rate, encoding, interim results on or off, custom vocabulary.\n2. Stream audio chunks in order. Send silence or keepalives so idle connections are not closed (rules vary by provider).\n3. Receive interim events (revisable) and final events (committed), often with timestamps, confidence and an endpoint flag.\n4. Normalize events into your own type, apply them to a transcript store, and pass finals to the next stage (usually the LLM).\n5. On close or error, flush, reconnect with backoff, and record metrics: latency to first partial, latency to final, error rate.",
    "whyItExists": "Building and running accurate ASR models needs data, GPUs and ongoing tuning. A managed STT API turns that into a pay-per-use call so product teams can focus on the application. The trade-off is vendor dependence, per-minute cost and sending audio to a third party.",
    "whenToUse": "Use a hosted STT service for most products, streaming for anything interactive and batch for recordings, archives and analytics.",
    "whenNotToUse": "Consider self-hosted or on-device models when audio cannot leave the customer's network or per-minute pricing becomes dominant at large volume, accepting the operations burden. Do not use streaming for after-the-fact transcription; batch is simpler and more accurate.",
    "commonMistakes": [
      "Appending every interim result to the transcript instead of replacing the current partial.",
      "Sending audio in a format the service was not configured for, such as 16 kHz PCM to an 8 kHz mulaw session.",
      "Treating a final result as a guaranteed end of the user's turn; endpointing is a hint and can fire mid-sentence.",
      "No reconnect or keepalive logic, so a dropped socket looks like a silent caller.",
      "Choosing a vendor from a feature list without testing latency and accuracy on real audio."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the timeline for the sentence 'cancel my order' in streaming mode: show three interim events, one final event and an endpoint, and mark which text the LLM should receive."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a fake STT server (a function that emits scripted interim/final events with delays) and a client that applies them through the transcript store from the example. Print the display after each event."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a captions component that renders live text from a scripted event stream, greying out interim text and turning it solid when finalized."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: replay duplicates, deliver revisions out of order, drop the connection mid-segment, and send a final for an unknown segment. Define the expected behavior for each and write checks that fail without your handling."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a vendor decision record for a customer's call-center STT: criteria, weights, test method, measured latency and accuracy, cost at expected volume, data-retention findings, the choice and the fallback."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Batch versus streaming STT: how do you choose?",
        "answer": "Streaming is for anything that must react while the person is still talking, such as voice agents and live captions. Batch is for recordings, since it is cheaper, simpler and typically more accurate with full context. Choosing streaming for a non-interactive job adds cost and failure modes for no gain."
      },
      {
        "question": "What is the difference between interim and final results?",
        "answer": "Interim results are revisable guesses emitted while audio is still arriving. Finals are committed for a segment and will not change. Your code should display interims but only act on finals, replacing rather than appending partials."
      },
      {
        "question": "The transcript shows duplicated sentences after a network blip. Diagnose it.",
        "answer": "Likely the client reconnected and the service replayed or the client re-sent buffered audio, producing duplicate finals. Key segments by id and revision, ignore finals already committed, and make the replay window explicit. Add a test that replays the same events twice."
      },
      {
        "question": "How do you measure STT latency in a voice agent?",
        "answer": "Timestamp when speech actually ends (from audio or VAD) and when the final transcript is received, plus time to the first interim. Track p50 and p95 per call, not averages, because the slow tail is what callers feel. Compare configurations such as endpointing delay against accuracy."
      },
      {
        "question": "A customer cannot send audio to a third party. What are your options?",
        "answer": "Self-host an open or licensed model in their environment, use an on-premises offering from a vendor, or process on-device. Explain the trade-offs: GPU and ops cost, accuracy and language coverage that may be lower, and you own scaling and updates. Confirm the actual compliance requirement before committing."
      },
      {
        "question": "How would you make a streaming connection resilient?",
        "answer": "Send keepalives, detect close and error events, reconnect with exponential backoff and jitter, and keep a short ring buffer of recent audio to replay. Surface a degraded state to the agent so it can reprompt, and emit metrics on reconnect counts. Test by killing the connection mid-call."
      }
    ],
    "relatedTopics": [
      "speech-recognition-fundamentals",
      "streaming-audio",
      "websocket-audio-streaming",
      "voice-agent-latency",
      "conversational-turn-detection"
    ],
    "keywords": [
      "STT",
      "streaming transcription",
      "batch transcription",
      "interim results",
      "endpointing",
      "diarization",
      "WebSocket"
    ]
  },
  {
    "id": "text-to-speech",
    "title": "Text-to-speech",
    "level": "beginner",
    "description": "Voice AI: turning text into spoken audio, choosing voices, and why streaming the audio matters for speed.",
    "explanation": "**Text-to-speech (TTS)** turns text into audio. In a voice agent it is the last step: the LLM writes a reply and TTS speaks it. Modern neural TTS predicts audio from text and produces natural prosody (rhythm, stress, intonation), though it can still mispronounce rare words and misread ambiguous text.\n\nTwo things decide how fast it feels. **Time to first audio** is the delay between sending text and getting the first playable bytes. **Streaming TTS** returns audio chunks as they are generated so playback starts before the full reply is synthesized. Combined with an LLM that streams tokens, you can speak the first sentence while the model is still writing the second.\n\nText must be prepared. TTS engines guess how to read digits, dates, currency, abbreviations and symbols, and guess wrong: '40213' might be read as a quantity instead of digits, 'St.' as 'saint' or 'street'. Normalize text for speech yourself (spell out IDs digit by digit, expand known abbreviations) and, where the provider supports it, use markup such as SSML (speech synthesis markup language) for pauses and pronunciation. Support differs by provider.\n\nVoice choice is a product decision: language and accent, pace, tone that fits the brand, and licensing.\n\n**What actually goes wrong in production**\n\n- **Long silence before the agent speaks**: you waited for the whole reply before synthesizing. Fix: stream LLM output, chunk at sentence boundaries, and start TTS on the first chunk.\n- **Mispronounced or misread values**: order numbers, phone numbers and amounts sound wrong. Fix: a text-normalization step with tests, SSML or pronunciation dictionaries where supported, and reading IDs digit by digit.\n- **Agent keeps talking after the caller interrupts**: queued audio still plays. Fix: on barge-in, cancel the synthesis request, flush the playback buffer and stop the chunker (see the second example).",
    "analogy": "It is a voice actor reading your script on demand, and like any actor they need the script written the way it should be spoken, not the way it is typed.",
    "examples": [
      {
        "title": "Preparing text so it is read correctly",
        "code": "const ONES = [\"zero\", \"one\", \"two\", \"three\", \"four\", \"five\", \"six\", \"seven\", \"eight\", \"nine\"];\nconst ABBREVIATIONS = { \"Dr.\": \"Doctor\", \"St.\": \"Street\", \"approx.\": \"approximately\" };\n\nfunction spellDigits(digits) {\n  return [...digits].map((d) => ONES[Number(d)]).join(\" \");\n}\n\nfunction prepareForSpeech(text) {\n  let out = text;\n  for (const [short, long] of Object.entries(ABBREVIATIONS)) {\n    out = out.split(short).join(long);\n  }\n  return out.replace(/\\d{4,}/g, (run) => spellDigits(run));\n}\n\nconsole.log(prepareForSpeech(\"Dr. Lee, order 40213 ships to 5 Main St.\"));",
        "explanation": "Runs with node. Known abbreviations are expanded and runs of four or more digits are read digit by digit, while small numbers like '5' are left for the engine. A real normalizer also handles dates, currency and units, and should have tests for each rule.",
        "walkthrough": [
          {
            "code": "function spellDigits(digits) {\n  return [...digits].map((d) => ONES[Number(d)]).join(\" \");\n}",
            "explanation": "Turns '40213' into 'four zero two one three' so an ID is never read as a quantity."
          },
          {
            "code": "out.split(short).join(long)",
            "explanation": "Replaces every occurrence without regex escaping issues in the abbreviation keys."
          },
          {
            "code": "out.replace(/\\d{4,}/g, (run) => spellDigits(run))",
            "explanation": "Only long digit runs are treated as identifiers; short numbers are left alone."
          },
          {
            "code": "console.log(prepareForSpeech(\"Dr. Lee, order 40213 ships to 5 Main St.\"));",
            "explanation": "Output: 'Doctor Lee, order four zero two one three ships to 5 Main Street'."
          }
        ]
      },
      {
        "title": "Failure case: sentence chunking and cancel on interruption",
        "code": "const NON_BREAKING = new Set([\"Dr.\", \"Mr.\", \"Mrs.\", \"St.\"]);\n\nfunction createSentenceChunker(speak) {\n  let buffer = \"\";\n  let cancelled = false;\n  function flush() {\n    const words = buffer.trimEnd().split(\" \");\n    const last = words[words.length - 1];\n    if (/[.!?]$/.test(last) && !NON_BREAKING.has(last)) {\n      speak(buffer.trim());\n      buffer = \"\";\n    }\n  }\n  return {\n    push(token) {\n      if (cancelled) return;\n      buffer += token;\n      if (token.endsWith(\" \")) flush();\n    },\n    end() {\n      if (!cancelled && buffer.trim()) speak(buffer.trim());\n      buffer = \"\";\n    },\n    cancel() {\n      cancelled = true;\n      buffer = \"\";\n    },\n  };\n}\n\nconst chunker = createSentenceChunker((s) => console.log(\"SPEAK:\", s));\nfor (const t of \"Ask Dr. Lee. He is in. \".split(/(?<= )/)) chunker.push(t);\nchunker.push(\"Wait \");\nchunker.cancel();\nchunker.push(\"never spoken. \");\nchunker.end();",
        "explanation": "Runs with node. Tokens from a streaming LLM are buffered and sent to TTS one sentence at a time; the abbreviation 'Dr.' does not end a sentence. After cancel() (simulating the caller interrupting), further tokens are dropped and buffered text is discarded, so nothing stale is spoken. Real TTS also needs its own request cancelled and the audio queue flushed."
      }
    ],
    "howItWorks": "1. The LLM streams text tokens.\n2. A chunker groups tokens into speakable units (usually sentences or clauses) and runs text normalization.\n3. Each chunk is sent to the TTS API; audio frames stream back (often PCM or an encoded format in small chunks).\n4. Frames are queued to the output: a WebRTC track, a telephony stream or the speaker, converted to the output sample rate and codec.\n5. On interruption, cancel the request, clear the queue and stop the chunker. Record time to first audio per turn.",
    "whyItExists": "Many users interact by phone or hands-free, and text replies are useless there. TTS lets software answer in a human voice at any hour and scale, at lower cost than recorded prompts or live staff. Pre-recorded audio is still better for fixed phrases where quality and zero latency matter.",
    "whenToUse": "Use TTS for dynamic replies in voice agents, accessibility features and notifications. Use streaming synthesis whenever the reply is long or latency is visible to the caller.",
    "whenNotToUse": "Use pre-recorded, professionally voiced clips for fixed prompts such as greetings and legal disclosures; they are faster, consistent and free of mispronunciation risk. Avoid TTS for content where an error is costly and unconfirmed, such as reading back dosages.",
    "commonMistakes": [
      "Waiting for the full LLM response before starting synthesis, so every turn begins with a long pause.",
      "Splitting chunks on every period and cutting 'Dr. Lee' or '3.5' in half.",
      "Not normalizing IDs, phone numbers and amounts, then being surprised by how they are spoken.",
      "Letting audio keep playing after a barge-in because only the playback was stopped, not the synthesis request.",
      "Producing audio at a sample rate or codec the output channel does not accept."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List ten strings that are ambiguous to read aloud (dates like 03/04, '1/2', 'Dr.', 'St.', '$1,200.50', 'A1B2') and say how you would want each spoken in a US-English support call."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend prepareForSpeech to handle currency ('$12.50' to 'twelve dollars fifty cents') and phone numbers (digit groups with pauses). Add five assertions."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: wire a fake streaming LLM (a generator of tokens with delays) to the sentence chunker and a fake TTS that logs each chunk with a timestamp; report time to first audio."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: tokens that split mid-word, abbreviations, decimal numbers, a very long sentence with no punctuation, and cancel arriving mid-chunk. Define limits (for example a max chunk length) and add checks for each."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a voice-selection and pronunciation guide for a customer: chosen voice and why, normalization rules, a pronunciation dictionary for their product names, consent and AI-disclosure notes, and how you test it."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why does streaming TTS matter for voice agents?",
        "answer": "Without streaming you wait for the whole reply to be synthesized before any sound plays, which adds seconds of dead air. Streaming lets playback start on the first chunk, and combined with a streaming LLM the perceived latency drops to roughly time to first sentence. It is one of the biggest latency levers."
      },
      {
        "question": "How do you chunk LLM output for TTS?",
        "answer": "Buffer tokens and flush at sentence or clause boundaries, skipping false boundaries like abbreviations and decimals, and cap chunk length so a punctuation-free run does not stall. Smaller chunks start sooner but can sound choppy because prosody depends on context. Tune against listening tests."
      },
      {
        "question": "Callers say the agent reads order numbers as one big number. What do you do?",
        "answer": "Add a normalization step that spells identifiers digit by digit (with grouping and pauses) before synthesis, and use SSML or a pronunciation dictionary where supported. Add unit tests with real identifier formats. Longer term, have the agent confirm identifiers by reading them back."
      },
      {
        "question": "How should the system behave when the caller interrupts the agent?",
        "answer": "Stop playback immediately, cancel the in-flight TTS request and the chunker, discard queued audio, and record what was actually spoken so the conversation history reflects it. Then handle the caller's new input as the next turn. Leaving queued audio playing makes the agent seem deaf."
      },
      {
        "question": "When would you choose pre-recorded audio over TTS?",
        "answer": "For fixed, high-stakes or high-volume phrases: greetings, legal disclosures, hold messages. They have zero synthesis latency, consistent quality and no mispronunciation risk, and they cost nothing per use. Use TTS for the dynamic parts."
      },
      {
        "question": "What are the risks of voice cloning in a customer project?",
        "answer": "Consent and rights: you need explicit permission from the person whose voice is cloned and must follow provider terms and local law. There is also impersonation and trust risk if callers think a real person is speaking. Prefer licensed stock voices unless the customer has a documented reason and consent."
      }
    ],
    "relatedTopics": [
      "streaming-llm-responses",
      "voice-agent-latency",
      "speech-interruption-handling",
      "audio-formats-and-codecs",
      "telephony-integrations"
    ],
    "keywords": [
      "TTS",
      "SSML",
      "streaming synthesis",
      "text normalization",
      "time to first audio",
      "voice",
      "barge-in"
    ]
  },
  {
    "id": "audio-formats-and-codecs",
    "title": "Audio formats and codecs",
    "level": "beginner",
    "description": "Voice AI: sample rate, bit depth, channels and codecs, and why phone audio differs from web audio.",
    "explanation": "Digital audio is described by a few numbers. **Sample rate** is samples per second: classic phone calls use 8 kHz, wideband voice and most speech models commonly use 16 kHz, music uses 44.1 or 48 kHz. **Bit depth** is the size of each sample, commonly 16 bits. **Channels** are mono (1) or stereo (2); voice agents are usually mono, though call recordings often put caller and agent on separate channels, which makes diarization trivial.\n\n**PCM** (pulse-code modulation) is raw, uncompressed audio: just the samples. Its size is simple arithmetic: bytes per second = sample rate x (bit depth / 8) x channels, so 16 kHz, 16-bit mono is 32,000 bytes per second. A **container** (WAV, Ogg) wraps audio with a header describing those numbers; a **codec** compresses it. Raw PCM has no header, so you must know the parameters out of band.\n\nCodecs you will meet in voice work: **G.711 mu-law** (US, Japan) and **A-law** (elsewhere) are 8 kHz, 8 bits per sample (64 kbit/s), simple logarithmic companding that every phone network understands. **Opus** is the flexible codec used by WebRTC, good from narrowband to full-band at low bitrates. Compression is **lossy** (information discarded) or **lossless** (FLAC); heavy compression and repeated transcoding can hurt ASR accuracy.\n\n**What actually goes wrong in production**\n\n- **Sample-rate mismatch**: 16 kHz audio sent as 8 kHz (or the reverse) sounds slow or fast, pitch-shifted, and ASR accuracy collapses with no error raised. Fix: assert the rate on every hop, put the format in the session config and log it, and test with a known tone.\n- **Wrong encoding or byte order**: mu-law read as 16-bit PCM is loud static. Fix: validate lengths and header fields, and never guess formats from file extensions.\n- **Chunk misalignment**: a chunk with an odd byte count splits a 16-bit sample, corrupting everything after it. Fix: buffer to whole-sample (and whole-frame) boundaries before decoding.",
    "analogy": "A codec is like zipping a file: smaller to ship, but both sides must agree on the format to open it, and opening it with the wrong settings gives garbage rather than an error.",
    "examples": [
      {
        "title": "Size, downsampling and mu-law in code",
        "code": "function rawBytes(seconds, sampleRate, bitDepth, channels) {\n  return seconds * sampleRate * (bitDepth / 8) * channels;\n}\n\nfunction downsampleBy2(samples) {\n  const out = new Int16Array(Math.floor(samples.length / 2));\n  for (let i = 0; i < out.length; i++) {\n    out[i] = (samples[2 * i] + samples[2 * i + 1]) >> 1;\n  }\n  return out;\n}\n\nfunction muLawEncode(sample) {\n  const BIAS = 0x84;\n  const sign = sample < 0 ? 0x80 : 0;\n  let magnitude = Math.min(Math.abs(sample), 32635) + BIAS;\n  let exponent = 7;\n  for (let mask = 0x4000; (magnitude & mask) === 0 && exponent > 0; mask >>= 1) exponent--;\n  const mantissa = (magnitude >> (exponent + 3)) & 0x0f;\n  return ~(sign | (exponent << 4) | mantissa) & 0xff;\n}\n\nconsole.log(rawBytes(60, 16000, 16, 1), rawBytes(60, 8000, 8, 1));\nconst wide = Int16Array.from([0, 1000, 2000, 3000, -4000, -5000]);\nconsole.log(Array.from(downsampleBy2(wide)));\nconsole.log([0, 1000, -1000, 32767].map(muLawEncode));",
        "explanation": "Runs with node. A minute of 16 kHz 16-bit mono is 1,920,000 bytes versus 480,000 for 8 kHz mu-law. The downsampler averages pairs: fine for teaching, but production code should use a proper resampler. mu-law encodes 0 as 255 and 32767 as 128, matching the G.711 convention.",
        "walkthrough": [
          {
            "code": "seconds * sampleRate * (bitDepth / 8) * channels",
            "explanation": "The universal size formula for uncompressed audio: samples per second, bytes per sample, number of channels."
          },
          {
            "code": "const sign = sample < 0 ? 0x80 : 0;",
            "explanation": "mu-law stores a sign bit, then a compressed magnitude."
          },
          {
            "code": "return ~(sign | (exponent << 4) | mantissa) & 0xff;",
            "explanation": "Pack sign, 3-bit exponent and 4-bit mantissa into one byte and invert, as G.711 requires."
          }
        ]
      },
      {
        "title": "Failure case: wrong sample rate and misaligned chunks",
        "code": "import struct, math\n\ndef make_tone(rate, seconds, hz=440):\n    n = int(rate * seconds)\n    return struct.pack(\"<%dh\" % n, *[int(8000 * math.sin(2 * math.pi * hz * i / rate)) for i in range(n)])\n\ndef describe(pcm, claimed_rate):\n    if len(pcm) % 2:\n        raise ValueError(\"odd byte count: not whole 16-bit samples\")\n    samples = len(pcm) // 2\n    return samples / claimed_rate\n\ndef zero_crossings_per_second(pcm, claimed_rate):\n    s = struct.unpack(\"<%dh\" % (len(pcm) // 2), pcm)\n    crossings = sum(1 for a, b in zip(s, s[1:]) if (a < 0) != (b < 0))\n    return crossings / 2 / describe(pcm, claimed_rate)\n\npcm = make_tone(16000, 1.0)\nprint(\"true rate :\", describe(pcm, 16000), round(zero_crossings_per_second(pcm, 16000)))\nprint(\"wrong rate:\", describe(pcm, 8000), round(zero_crossings_per_second(pcm, 8000)))\ntry:\n    describe(pcm[:-1], 16000)\nexcept ValueError as e:\n    print(\"rejected:\", e)",
        "language": "python",
        "explanation": "Runs with python3. The same bytes are read as 16 kHz and as 8 kHz: duration doubles (1.0 s to 2.0 s) and the measured tone halves (440 Hz to 220 Hz), which is exactly the slow, low-pitched audio you hear in production, with no exception thrown. The odd-length chunk is rejected instead of being decoded into garbage."
      }
    ],
    "howItWorks": "1. A source produces audio in some format: phone network mu-law at 8 kHz, a browser microphone at 48 kHz Opus, a file in WAV.\n2. The edge decodes to PCM, resamples to what the consumer needs (STT often wants 16 kHz 16-bit mono), and downmixes channels.\n3. Audio is split into small fixed-duration frames (for example 20 ms) for streaming; each frame must hold whole samples.\n4. The reverse path for TTS: PCM from the engine is resampled and encoded to what the channel accepts (mu-law for telephony, Opus for WebRTC).\n5. Format is declared in session config, asserted on each hop and logged.",
    "whyItExists": "Raw audio is large and networks are limited, so codecs trade fidelity for bandwidth and compatibility; phone networks standardized on tiny 8 kHz formats decades ago and still use them. Different systems chose different formats, so converting between them is unavoidable in integrations.",
    "whenToUse": "Know these numbers whenever you connect telephony, WebRTC, STT and TTS, or store recordings. Pick the least lossy format your slowest hop supports, and convert once at the boundary.",
    "whenNotToUse": "Do not transcode needlessly or chain lossy codecs (mu-law to MP3 to Opus); each pass degrades quality and costs latency. Do not hand-roll resamplers or codecs in production; use a vetted library or the provider's built-in conversion.",
    "commonMistakes": [
      "Assuming all audio is 16 kHz and not checking what telephony or the browser actually delivers.",
      "Trusting a file extension instead of reading the header or the declared stream format.",
      "Downsampling by dropping samples without low-pass filtering, causing aliasing artifacts that confuse ASR.",
      "Decoding chunks without aligning to sample boundaries, corrupting audio after a network split.",
      "Confusing mu-law and A-law, or either with linear PCM."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Compute bytes per second and bytes per hour for: 8 kHz mu-law mono, 16 kHz 16-bit mono, 48 kHz 16-bit stereo. Which is a phone call, which is a studio recording, and which would you send to STT?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that takes a mu-law byte array and returns 16-bit PCM (the decode direction). Round-trip a sine wave through your encoder and decoder and print the maximum error."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a small WAV header reader (Python struct) that prints sample rate, bit depth, channels and duration, and rejects files whose declared data length does not match the file size."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed 16 kHz audio as 8 kHz, mu-law as PCM, big-endian as little-endian, and odd-length chunks into your pipeline. Record the symptom of each and add an assertion or check that catches it before STT."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page audio format contract for a customer integration: format at each hop (caller, telephony, your service, STT, TTS), who converts, frame size, how format is declared and verified, and how you test it with a known tone."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why do phone calls sound worse than a video call?",
        "answer": "Traditional telephony uses 8 kHz audio with G.711 mu-law or A-law, which captures only roughly up to 4 kHz of the spectrum. WebRTC calls commonly use Opus at higher sample rates and richer bandwidth. This narrowband audio also lowers ASR accuracy compared with wideband input."
      },
      {
        "question": "How much data is a minute of 16 kHz, 16-bit mono PCM?",
        "answer": "16,000 samples per second x 2 bytes x 1 channel = 32,000 bytes per second, so 1,920,000 bytes per minute (about 1.9 MB). The same minute as 8 kHz mu-law is 480,000 bytes. Knowing this helps size buffers, storage and bandwidth."
      },
      {
        "question": "STT results suddenly got terrible after a telephony change. What do you check?",
        "answer": "First the audio format: sample rate, encoding (mu-law versus linear PCM), byte order and channel count at each hop, comparing against what the STT session was configured for. Capture a few seconds of the raw audio, check duration and pitch with a known reference, and diff against a working call."
      },
      {
        "question": "What is the difference between a codec and a container?",
        "answer": "A codec encodes and decodes the audio signal (Opus, mu-law, MP3), while a container is a file or stream wrapper that stores the encoded data plus metadata (WAV, Ogg, MP4). Opus is commonly carried in Ogg or inside RTP packets. Raw PCM has neither, so its parameters must be communicated separately."
      },
      {
        "question": "Where in a pipeline should you do format conversion, and why?",
        "answer": "Once, at the edge where audio enters or leaves your system, so internal components share a single format. Every extra conversion adds latency, CPU and quality loss, and each hop is another chance for a mismatch bug. Assert the format in config."
      },
      {
        "question": "Would you use lossy compression for stored call recordings used for QA and later model evaluation?",
        "answer": "It depends. Moderate lossy compression is often fine for human QA and saves storage, but if you will re-run STT or evaluate models on the recordings, compression artifacts can bias results, so keep a lossless or minimally compressed copy for a defined period. Also apply retention and consent rules."
      }
    ],
    "relatedTopics": [
      "streaming-audio",
      "webrtc-fundamentals",
      "telephony-integrations",
      "speech-to-text",
      "text-to-speech"
    ],
    "keywords": [
      "PCM",
      "sample rate",
      "mu-law",
      "G.711",
      "Opus",
      "codec",
      "resampling",
      "WAV"
    ]
  },
  {
    "id": "streaming-audio",
    "title": "Streaming audio",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Sending and receiving audio in small frames instead of whole files, and how frame size, buffering and packet loss shape delay and quality.",
    "explanation": "**Streaming audio** means moving sound as a continuous series of small **frames** while it is still being captured, instead of as one finished file. Voice agents need it because a conversation cannot wait for the speaker to finish a recording, upload it, and download a reply.\n\nRaw audio is **PCM**: a number (a **sample**) measured many times per second. At 16 kHz, 16-bit mono, that is 16,000 samples per second and 2 bytes each, so 32,000 bytes per second. A **frame** is a fixed slice, commonly 10 to 40 ms; at 20 ms that is 320 samples or 640 bytes. Telephone audio is commonly 8 kHz mu-law or A-law, so a 20 ms frame is 160 bytes. Confirm sample rate, bit depth, channels and encoding with the sender; mismatches sound like chipmunks, static or silence.\n\n**Frame size is a trade-off.** Small frames cut delay but mean more packets, more header overhead and more scheduling work. Large frames are efficient but add their whole length to latency, because you cannot send a frame until it is full. Realtime voice commonly uses 20 ms.\n\n**The network does not deliver evenly.** Packets arrive late, out of order, bunched together, or never (this variation is called **jitter**). The receiver uses a **jitter buffer**: it holds a few frames, reorders by sequence number, and plays at a steady pace. A deeper buffer hides more jitter but adds delay; a shallow one gives glitches. A frame that arrives after its playout time is dropped and the gap is covered by silence or **packet loss concealment**.\n\n**What actually goes wrong in production:**\n- **Format mismatch:** you send 24 kHz audio to a service expecting 16 kHz. Fix: assert the format at the boundary and resample explicitly; log it on connect.\n- **Backlog after a stall:** the consumer pauses for a second, frames pile up, and the agent then answers 'old' audio. Fix: bound the queue, drop or skip stale frames, and prefer freshness over completeness for live speech.\n- **Frames split mid-sample:** a 16-bit sample cut across two network reads produces loud noise. Fix: buffer until you have whole samples (an even byte count) before decoding.",
    "analogy": "A live radio broadcast rather than a mailed tape: each second is sent as it happens, and the listener keeps a small cushion of sound so a hiccup in delivery does not become a hiccup in the music.",
    "examples": [
      {
        "title": "Cutting PCM into fixed-length frames",
        "code": "function* frames(pcm, sampleRate, ms) {\n  const bytesPerFrame = ((sampleRate * ms) / 1000) * 2;\n  for (let offset = 0; offset < pcm.length; offset += bytesPerFrame) {\n    yield pcm.subarray(offset, offset + bytesPerFrame);\n  }\n}\n\nconst oneSecond = Buffer.alloc(16000 * 2);\nconst list = [...frames(oneSecond, 16000, 20)];\nconsole.log(\"frames:\", list.length);\nconsole.log(\"bytes per frame:\", list[0].length);\n\nconst odd = Buffer.alloc(16000 * 2 + 100);\nconst oddList = [...frames(odd, 16000, 20)];\nconsole.log(\"last frame bytes:\", oddList.at(-1).length);",
        "explanation": "Frame size in bytes comes from sample rate, duration and 2 bytes per 16-bit sample. The final frame can be short, so real code pads it or holds it until more audio arrives. Runs offline with Node.",
        "walkthrough": [
          {
            "code": "const bytesPerFrame = ((sampleRate * ms) / 1000) * 2;",
            "explanation": "Samples per frame times 2 bytes. At 16 kHz and 20 ms that is 320 samples, 640 bytes."
          },
          {
            "code": "for (let offset = 0; offset < pcm.length; offset += bytesPerFrame)",
            "explanation": "Walk the buffer one frame at a time."
          },
          {
            "code": "yield pcm.subarray(offset, offset + bytesPerFrame);",
            "explanation": "subarray gives a view, not a copy, so cutting is cheap. The last view is shorter if the audio does not divide evenly."
          },
          {
            "code": "const oneSecond = Buffer.alloc(16000 * 2);",
            "explanation": "One second of silent 16 kHz 16-bit audio is 32,000 bytes, which gives exactly 50 frames of 20 ms."
          },
          {
            "code": "const odd = Buffer.alloc(16000 * 2 + 100);",
            "explanation": "A remainder shows up as a short last frame (100 bytes here), the edge case that corrupts decoders that assume fixed size."
          }
        ]
      },
      {
        "title": "Failure case: a jitter buffer with a late packet",
        "code": "class JitterBuffer {\n  constructor(depth) {\n    this.depth = depth;\n    this.packets = new Map();\n    this.next = 0;\n    this.started = false;\n  }\n  push(seq) {\n    if (this.started && seq < this.next) return false;\n    this.packets.set(seq, `frame${seq}`);\n    return true;\n  }\n  pop() {\n    if (!this.started) {\n      if (this.packets.size < this.depth) return null;\n      this.started = true;\n      this.next = Math.min(...this.packets.keys());\n    }\n    const frame = this.packets.get(this.next) ?? \"SILENCE\";\n    this.packets.delete(this.next++);\n    return frame;\n  }\n}\n\nconst buffer = new JitterBuffer(2);\nconst arrivals = [[0], [2, 1], [], [4], [5], [3], []];\narrivals.forEach((batch, tick) => {\n  const accepted = batch.map((seq) => `${seq}:${buffer.push(seq) ? \"ok\" : \"late\"}`);\n  console.log(`tick ${tick} arrive [${accepted}] play ${buffer.pop()}`);\n});",
        "explanation": "Packets 2 and 1 arrive swapped and are reordered. Packet 3 misses its playout slot, so silence is played, and when it finally arrives it is rejected as late. Depth 2 means playback waits for two frames first. Runs offline with Node."
      }
    ],
    "howItWorks": "**Capture and send:** cut the microphone PCM to the frame size, optionally encode (Opus for WebRTC, mu-law for telephony), add a sequence number and timestamp, and send.\n\n**Receive and play:** frames enter a jitter buffer keyed by sequence number. A steady playout clock pulls one frame per interval. Missing frame at pull time: play silence or conceal, move on, and discard it if it shows up later. Over WebSocket (TCP), ordering is guaranteed but one lost segment stalls everything behind it; over UDP/RTP, loss is visible but nothing blocks.",
    "whyItExists": "Whole-file transfer adds the full utterance length to every reply. Streaming trades some complexity (framing, buffering, loss handling) for responsiveness; record-then-upload is still right for batch transcription.",
    "whenToUse": "Use streaming for live calls, voice agents, live captions and anything where the first words of the answer should start before the user finishes.",
    "whenNotToUse": "For uploaded recordings, voicemail or meeting archives, send the file to a batch transcription endpoint; it is simpler and often cheaper and more accurate because the model sees full context.",
    "commonMistakes": [
      "Assuming a sample rate instead of checking it, then sending 8 kHz telephone audio to a model expecting 16 kHz.",
      "Treating network reads as frame boundaries; TCP and WebSocket reads can split or merge your frames.",
      "Using an unbounded queue, so a slow consumer builds seconds of latency silently.",
      "Choosing a very large chunk size 'for efficiency' and then wondering why replies feel slow.",
      "Mixing byte counts and sample counts, which gives half or double the intended frame length."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Compute the byte size of a 30 ms frame for (a) 8 kHz mu-law mono and (b) 24 kHz 16-bit PCM mono. Then explain in two sentences why a 200 ms frame feels slow to a caller."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that accepts arbitrary-length byte chunks (as from a socket) and emits only complete 20 ms frames, keeping the remainder for the next call. Test it with chunks of 1, 7 and 1000 bytes."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a simulated call pipeline that cuts a generated tone into frames, delivers them with random delay and reordering, and plays them through a jitter buffer. Report glitches for depths 1, 3 and 6."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: stall the consumer for 2 seconds, send a wrong sample rate, and split a frame mid-sample. For each, show the symptom, then add a bounded queue, a format check and a whole-sample guard."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for 'caller says audio is choppy or delayed'. Include what to log (format, frame size, buffer depth, late/dropped counts), the three most likely causes, and how to tell them apart."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why stream audio in small frames rather than send a file?",
        "answer": "A conversation needs the first part of the reply to start before the speaker ends, and a file adds the whole utterance length to the delay. Frames let capture, transcription and playback overlap. The cost is framing logic, buffering and loss handling."
      },
      {
        "question": "How do you pick a frame size?",
        "answer": "Start from the transport and the consumer: 20 ms is a common default for realtime voice, and STT providers often accept larger chunks. Smaller means lower latency but more overhead; larger means fewer messages but each adds its full length to the delay."
      },
      {
        "question": "What does a jitter buffer do and what is its trade-off?",
        "answer": "It reorders frames and holds a few so playback is steady despite uneven arrival. A deeper buffer tolerates more jitter but adds latency; a shallow one is responsive but glitchy. Adaptive depth that grows during bad network and shrinks afterwards is the usual compromise."
      },
      {
        "question": "Scenario: the agent answers things the caller said several seconds ago. What do you check?",
        "answer": "Look for backlog: an unbounded queue, a slow STT or model consumer, or a stalled socket that later flushed. Fix with bounded queues, dropping stale frames, and an alert on queue age."
      },
      {
        "question": "Audio is loud static only. What are the likely causes?",
        "answer": "Almost always a format mismatch: wrong sample rate, wrong bit depth, mu-law treated as PCM, or wrong endianness or channel count. A frame split mid-sample is another cause. Dump a few frames to a WAV with the assumed header and listen, then compare to the sender's documented format."
      },
      {
        "question": "WebSocket or UDP/RTP for audio, as a senior would choose?",
        "answer": "WebSocket is simpler, passes firewalls and is fine for server-to-server or provider streaming, but TCP head-of-line blocking can add delay spikes on lossy links. UDP/RTP (via WebRTC) tolerates loss better and gives lower delay for end-user devices. For browser or mobile callers I would use WebRTC; between my servers and an STT provider, a WebSocket is usually enough."
      }
    ],
    "keywords": [
      "PCM",
      "sample rate",
      "frame",
      "jitter buffer",
      "packet loss concealment",
      "mu-law",
      "latency",
      "backpressure"
    ],
    "relatedTopics": [
      "audio-formats-and-codecs",
      "voice-activity-detection",
      "websocket-audio-streaming",
      "voice-agent-latency",
      "webrtc-fundamentals"
    ]
  },
  {
    "id": "voice-activity-detection",
    "title": "Voice activity detection",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Deciding frame by frame whether audio contains speech, then turning those decisions into stable speech segments without clipping or flicker.",
    "explanation": "**Voice activity detection (VAD)** labels each short audio frame as speech or non-speech. A voice agent uses it to know when the user started talking (to stop its own speech), when they stopped (to start answering), and which audio is worth sending to speech-to-text.\n\n**Two layers matter.** The first is the per-frame classifier. The simplest is an **energy** test: compute the **RMS** (root mean square, the average loudness) of the frame and compare it to a threshold. It is cheap but treats any loud noise as speech and misses quiet speakers. Better detectors use a small model; commonly used ones include WebRTC's built-in VAD and neural models such as Silero VAD. The second layer is the **segmenter**, a small state machine that turns noisy per-frame labels into clean segments.\n\n**The segmenter is where most engineering lives.** Real speech has pauses between words, and noise has isolated loud frames. So you add:\n- **Minimum speech duration:** require N consecutive speech frames before declaring start, to reject clicks.\n- **Hangover (a.k.a. silence timeout):** keep the segment open for M quiet frames before declaring end, so a short pause does not split a word.\n- **Pre-roll:** keep the last few hundred ms of audio before the start, so the first syllable is not clipped.\n- **Hysteresis:** use a higher threshold to start than to continue.\n\n**The key trade-off is endpointing delay.** A long hangover (say 700 ms) avoids cutting people off mid-thought but makes every reply feel slow; a short one (say 200 ms) is snappy but interrupts people who pause to think. Silence alone is a weak signal for 'finished', so production agents combine VAD with turn detection.\n\n**What actually goes wrong in production:**\n- **Background noise (call centers, cars):** the fixed threshold fires constantly or never. Fix: noise suppression upstream, an adaptive noise floor, or a model-based VAD, and test on recordings from the real environment.\n- **Clipped first word:** start detection lags speech onset. Fix: pre-roll buffer.\n- **Agent hears itself:** its own voice leaks into the mic and VAD calls it the user. Fix: echo cancellation, or ignore VAD while playing unless barge-in is confirmed.",
    "analogy": "A bouncer who ignores a single cough at the door but lets someone in after a few steps toward it, and who waits a moment after they stop moving before deciding the doorway is empty.",
    "examples": [
      {
        "title": "Energy-based per-frame detection",
        "code": "function frameLevels(levels, frameSize = 160) {\n  return levels.map((amplitude) =>\n    Float32Array.from({ length: frameSize }, (_, i) => amplitude * Math.sin(i / 3)),\n  );\n}\n\nfunction rms(samples) {\n  let sum = 0;\n  for (const s of samples) sum += s * s;\n  return Math.sqrt(sum / samples.length);\n}\n\nfunction isSpeech(samples, threshold) {\n  return rms(samples) > threshold;\n}\n\nconst frames = frameLevels([0.001, 0.002, 0.3, 0.4, 0.35, 0.002, 0.05, 0.001]);\nconsole.log(frames.map((f) => (isSpeech(f, 0.03) ? \"S\" : \".\")).join(\"\"));\nconsole.log(frames.map((f) => (isSpeech(f, 0.1) ? \"S\" : \".\")).join(\"\"));\nconsole.log(frames.map((f) => rms(f).toFixed(3)).join(\" \"));",
        "explanation": "Synthetic frames at known amplitudes, so the output is predictable. A low threshold catches the quiet 0.05 frame (and in real audio would catch more noise); a high one drops it. Runs offline with Node.",
        "walkthrough": [
          {
            "code": "Float32Array.from({ length: frameSize }, (_, i) => amplitude * Math.sin(i / 3))",
            "explanation": "Make a frame of 160 samples (10 ms at 16 kHz) with a given loudness, to stand in for microphone data."
          },
          {
            "code": "sum += s * s;",
            "explanation": "Square each sample so negative and positive swings both count as energy."
          },
          {
            "code": "Math.sqrt(sum / samples.length)",
            "explanation": "Mean of squares, then square root: the RMS, a stable loudness measure for the frame."
          },
          {
            "code": "rms(samples) > threshold",
            "explanation": "The whole detector is one comparison. All the sensitivity tuning is the threshold."
          },
          {
            "code": "isSpeech(f, 0.03) ... isSpeech(f, 0.1)",
            "explanation": "Same audio, two thresholds, different labels. That gap is why one fixed number rarely survives different microphones and rooms."
          }
        ]
      },
      {
        "title": "Failure case: flicker, hangover and minimum duration",
        "code": "function segment(flags, { minSpeech, hangover }) {\n  const segments = [];\n  let start = null;\n  let run = 0;\n  let quiet = 0;\n  flags.forEach((speech, i) => {\n    if (speech) {\n      run++;\n      quiet = 0;\n      if (start === null && run >= minSpeech) start = i - run + 1;\n    } else {\n      run = 0;\n      if (start !== null && ++quiet > hangover) {\n        segments.push([start, i - quiet]);\n        start = null;\n      }\n    }\n  });\n  if (start !== null) segments.push([start, flags.length - 1 - quiet]);\n  return segments;\n}\n\nconst flags = [...\"..S.......SSS.SS..S.SSS.....SSSS......\"].map((c) => c === \"S\");\nconsole.log(\"naive   \", JSON.stringify(segment(flags, { minSpeech: 1, hangover: 0 })));\nconsole.log(\"tuned   \", JSON.stringify(segment(flags, { minSpeech: 3, hangover: 2 })));\nconsole.log(\"endpoint\", JSON.stringify(segment(flags, { minSpeech: 3, hangover: 8 })));",
        "explanation": "The same frame labels segmented three ways. Naive splits on every blip and keeps a lone click (frame 2 and 18). Tuned (minSpeech 3, hangover 2) rejects clicks and bridges short gaps but still splits at a 5-frame pause. A hangover of 8 frames merges everything into one segment, which shows the cutoff-versus-latency trade. Runs offline with Node."
      }
    ],
    "howItWorks": "**Pipeline:** frame the audio (10, 20 or 30 ms, which classic VADs require) -> compute features or run the model -> get a speech probability or boolean -> feed it to the segmenter -> emit events such as speech_start and speech_end, plus the buffered audio.\n\n**Segmenter states:** IDLE (waiting, keeping a rolling pre-roll), SPEAKING (accumulating), and an implicit TRAILING state during hangover. Model-based VADs output a probability, so you set a start threshold and a lower stop threshold for hysteresis. Keep thresholds, minimum duration and hangover as configuration, tuned on the customer's real recordings.",
    "whyItExists": "Sending every frame to STT wastes money and processes noise, and a voice agent has no other cheap signal for 'the user started or stopped talking'. VAD is that signal. The alternative of running full recognition continuously costs more and adds delay.",
    "whenToUse": "Use VAD to gate STT input, trigger barge-in (stop the agent when the user speaks), find segment boundaries, and trim silence before storing or analyzing audio.",
    "whenNotToUse": "Do not rely on VAD alone to decide a turn is over; people pause mid-sentence, so combine it with turn detection or the STT provider's endpointing. If your STT provider endpoints reliably, a second VAD may add nothing.",
    "commonMistakes": [
      "Using one hard-coded energy threshold across all callers and devices.",
      "Having no minimum duration, so door slams and key clicks interrupt the agent.",
      "Having no pre-roll, so the first syllable of every utterance is missing from the transcript.",
      "Running VAD on the agent's own echo, so it interrupts itself.",
      "Testing only on clean studio audio instead of recordings with the customer's real noise."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the IDLE/SPEAKING/TRAILING state machine. For each transition write what triggers it and which parameter (min duration, hangover, thresholds) controls it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Implement an energy VAD with an adaptive noise floor (for example, track a slow average of quiet frames and set the threshold at a multiple of it). Test with a tone at three loudness levels over noise."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a recorder that listens to a frame stream and writes each speech segment to its own file with 300 ms pre-roll and 500 ms hangover. Count segments on a scripted input with pauses and clicks."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add constant background noise, a loud click, a long mid-sentence pause, and playback echo. Record how each affects false starts and cut-offs, then change the parameters and measure again."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record for choosing hangover and thresholds for a support-line agent. Include how you collected sample calls, the metrics (cut-off rate, added latency), the chosen values and when to revisit."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is VAD and why do voice agents need it?",
        "answer": "It labels frames as speech or not. The agent needs it to detect when the user starts (to stop talking) and stops (to respond), and to avoid sending silence to STT. It is cheap and runs continuously."
      },
      {
        "question": "Why is an energy threshold alone not enough?",
        "answer": "Loudness is not speech: noise, music and clicks can be loud, and quiet speakers can be below any fixed threshold. Different microphones and rooms shift levels. You add adaptive noise floors, minimum durations and hangover, or use a model-based VAD."
      },
      {
        "question": "Explain hangover and its trade-off.",
        "answer": "Hangover keeps a segment open for a set time after the last speech frame so short pauses do not split it. Long hangover avoids cutting people off but delays every response; short hangover is fast but interrupts thinkers. Tune it with real calls and pair it with turn detection."
      },
      {
        "question": "Scenario: users complain the agent cuts them off when they pause. What do you change?",
        "answer": "Check the end-of-speech timeout first and consider raising it, but a global increase slows every reply. A better fix is semantic turn detection, or a shorter timeout only when the transcript sounds complete."
      },
      {
        "question": "Scenario: transcripts are missing the first word of each sentence.",
        "answer": "Start detection lags onset, and audio before it was thrown away. Add a pre-roll buffer of a few hundred milliseconds."
      },
      {
        "question": "How would you pick between WebRTC VAD, a neural VAD, and provider endpointing?",
        "answer": "WebRTC VAD is light and fine for clean audio. A neural VAD copes better with noise at slightly higher CPU cost. Provider endpointing is least work if its latency and accuracy meet requirements. I would evaluate on a labeled sample of the customer's calls and choose the simplest that meets the false-start and cut-off targets."
      }
    ],
    "keywords": [
      "VAD",
      "RMS energy",
      "hangover",
      "endpointing",
      "pre-roll",
      "hysteresis",
      "barge-in",
      "noise floor"
    ],
    "relatedTopics": [
      "streaming-audio",
      "conversational-turn-detection",
      "speech-interruption-handling",
      "voice-agent-latency",
      "speech-to-text"
    ]
  },
  {
    "id": "speaker-detection",
    "title": "Speaker detection",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Working out who spoke when (diarization): using separate channels where possible, and assigning words to speakers when overlap and errors are expected.",
    "explanation": "**Speaker detection**, formally **diarization**, answers 'who spoke when' by splitting a recording into time segments labeled Speaker 1, Speaker 2 and so on. It does not know names; it only groups segments that sound like the same voice. Naming a speaker is a separate task, **speaker identification**, which compares a voice to enrolled samples and has privacy and consent implications.\n\n**Always prefer channel separation when you can get it.** Telephony and many call platforms can record each party on its own channel (agent left, customer right). Then the 'speaker' is the channel and no guessing is needed. Diarization is for mixed single-channel audio, such as an in-room meeting or a mono recording. Typical diarization pipelines detect speech, compute a **voice embedding** (a numeric fingerprint) per short window, then cluster embeddings into speakers.\n\n**Where it is weak:** overlapping speech (two people at once is usually assigned to one), very short turns like 'yes' or 'mm-hm', similar voices, many speakers, background voices, and low-quality audio. Labels can swap partway through a long recording. Treat the output as a useful hint with error, not ground truth.\n\n**Joining with the transcript:** STT gives words with timestamps, diarization gives turns with timestamps. You assign each word to the turn it overlaps most, then merge consecutive words of the same speaker. Decide deliberately what happens to words that straddle a boundary or fall outside any turn.\n\n**What actually goes wrong in production:**\n- **Role confusion:** Speaker 1 is assumed to be the agent but the customer spoke first. Fix: map roles by channel or by known agent audio, never by label order.\n- **Overlap and backchannel:** summaries attribute the customer's words to the agent. Fix: use separate channels, and flag low-confidence segments.\n- **Privacy:** voiceprints are biometric data in many jurisdictions. Fix: do not enroll or store embeddings without a legal basis and consent, and ask the customer's compliance team.",
    "analogy": "Color-coding a meeting transcript by person without knowing their names: you can tell the voices apart and mark them, but two people talking at once turn the highlighter muddy.",
    "examples": [
      {
        "title": "Two-channel call: speaker comes from the channel",
        "code": "channels = {\n    \"agent\": [(0.0, 3.2, \"Thanks for calling.\"), (3.5, 5.0, \"How can I help?\")],\n    \"customer\": [(4.7, 9.0, \"My order never arrived.\"), (9.2, 10.5, \"It was due Monday.\")],\n}\n\nturns = sorted(\n    (start, end, speaker, text)\n    for speaker, items in channels.items()\n    for start, end, text in items\n)\n\nfor start, end, speaker, text in turns:\n    print(f\"{start:5.1f}-{end:5.1f} {speaker:8} {text}\")\n\noverlap = [\n    (a, b)\n    for a, b in zip(turns, turns[1:])\n    if b[0] < a[1]\n]\nprint(\"overlapping turns:\", len(overlap))",
        "language": "python",
        "explanation": "Each channel already says who spoke, so the work is just merging and ordering turns. The overlap check finds where the customer began talking before the agent finished, something a mono diarizer would likely hide. Runs with Python stdlib.",
        "walkthrough": [
          {
            "code": "channels = {\"agent\": [...], \"customer\": [...]}",
            "explanation": "Each party was recorded on its own channel and transcribed separately, giving (start, end, text) per turn."
          },
          {
            "code": "sorted((start, end, speaker, text) for ...)",
            "explanation": "Flatten both channels into one list and sort by start time to rebuild the conversation order."
          },
          {
            "code": "print(f\"{start:5.1f}-{end:5.1f} {speaker:8} {text}\")",
            "explanation": "The speaker label is just the channel name; no model and no guessing."
          },
          {
            "code": "zip(turns, turns[1:])",
            "explanation": "Compare each turn with the next one in time order."
          },
          {
            "code": "if b[0] < a[1]",
            "explanation": "If the next turn starts before this one ends, people talked over each other. That is useful data for interruption analysis."
          }
        ]
      },
      {
        "title": "Failure case: assigning words to diarized turns",
        "code": "speaker_turns = [(0.0, 4.0, \"S1\"), (4.0, 7.0, \"S2\"), (7.0, 9.0, \"S1\")]\nwords = [\n    (0.2, 0.6, \"hello\"),\n    (3.8, 4.4, \"yes\"),\n    (4.5, 4.9, \"sure\"),\n    (9.5, 9.9, \"bye\"),\n]\n\ndef overlap(a_start, a_end, b_start, b_end):\n    return max(0.0, min(a_end, b_end) - max(a_start, b_start))\n\ndef label(word):\n    start, end, text = word\n    best, best_overlap = \"UNKNOWN\", 0.0\n    for t_start, t_end, speaker in speaker_turns:\n        amount = overlap(start, end, t_start, t_end)\n        if amount > best_overlap:\n            best, best_overlap = speaker, amount\n    return best\n\nfor word in words:\n    print(f\"{word[2]:6} {label(word)}\")",
        "language": "python",
        "explanation": "'yes' straddles the S1/S2 boundary and goes to the speaker with the larger overlap (S2). 'bye' falls outside every turn and is labeled UNKNOWN rather than forced onto the wrong person. Runs with Python stdlib."
      }
    ],
    "howItWorks": "**Mono diarization:** speech detection -> split into windows -> embed each window -> cluster embeddings (the cluster count is given or estimated) -> smooth into turns -> output (start, end, speaker label). Newer systems also model overlap. Quality is commonly reported as **diarization error rate (DER)**, which combines missed speech, false alarms and wrong-speaker time.\n\n**Multichannel:** transcribe each channel separately, tag by channel, merge by timestamp. Make sure channels are time-aligned and that no channel contains a mix, which happens when a conference bridge folds multiple people into one leg.",
    "whyItExists": "Meeting notes, call QA and summaries need to say who said what, and a transcript without speakers is hard to act on. Channel separation solves it cheaply when available; diarization exists for the many cases where it is not.",
    "whenToUse": "Use channel separation for any call center or telephony integration. Use diarization for mono meeting recordings, interviews and podcasts, with expectations set that it makes mistakes.",
    "whenNotToUse": "Do not use diarization to attribute legal or compliance statements when a wrong label has consequences, or when you already have per-channel audio. Avoid speaker identification (voiceprints) unless consent and storage rules are clear; a simple role label from the channel usually meets the need.",
    "commonMistakes": [
      "Assuming Speaker 1 is the agent because they spoke first.",
      "Running diarization on a mono mix when the platform could record two channels.",
      "Ignoring overlap and backchannel, which makes summaries misattribute short replies.",
      "Splitting words at turn boundaries without a deliberate rule for straddling or unlabeled words.",
      "Storing voice embeddings or voiceprints without consent and a retention rule."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these as channel separation, diarization or speaker identification: (a) agent on left, customer on right; (b) 'Speaker 2 said...' in a mono meeting; (c) matching a voice to 'Priya' from an enrolled sample. Explain what each needs."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a function that takes words with timestamps and speaker turns, assigns each word by maximum overlap, merges consecutive same-speaker words into utterances, and marks unassigned words UNKNOWN."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: take two per-channel transcripts and produce a merged, time-ordered conversation view that also lists every interruption (a turn starting before the previous other-party turn ended)."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed turns with overlap, a 0.3 second 'yes', words past the last turn, and swapped labels halfway. Show what your join does in each case and add a confidence field or flag for risky segments."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page decision record: when this product uses channel separation versus provider diarization versus nothing, what accuracy caveat is shown to users, and what the privacy policy says about voice data."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is diarization and how is it different from speaker identification?",
        "answer": "Diarization groups speech by voice and labels Speaker 1, 2, and so on, without names. Identification matches a voice to a known enrolled person. Identification needs stored voiceprints and so raises more privacy and consent issues."
      },
      {
        "question": "How would you get reliable speaker labels on support calls?",
        "answer": "Record each leg on its own channel and tag by channel. It is exact for roles and needs no model. Diarization of a mixed recording is the fallback, with the caveat that a conference bridge may merge several people into one leg."
      },
      {
        "question": "Why do diarizers fail on short utterances and overlap?",
        "answer": "A voice embedding needs enough audio to be reliable, and one second or less is noisy. During overlap, two voices are mixed and the system usually picks one. So backchannels like 'yes' are commonly misattributed."
      },
      {
        "question": "Scenario: a QA team says the summary credits the customer's complaint to the agent. How do you investigate?",
        "answer": "Check whether the audio was mono or two-channel, then inspect the segment's timestamps for overlap or a boundary straddle. Confirm how roles were mapped; label order is a common bug. Fix by using channels or by mapping roles from agent-side audio, and flag low-confidence spans."
      },
      {
        "question": "How do you join STT words with diarization turns?",
        "answer": "Compare each word's time span to the turns and pick the largest overlap, with a defined fallback for words outside any turn, such as nearest turn within a limit or UNKNOWN. Then merge consecutive words with the same speaker. Test boundary cases explicitly."
      },
      {
        "question": "A customer wants voice enrollment so the system recognises returning callers. What do you say?",
        "answer": "That is speaker identification with biometric data, so I would raise consent, legal basis, retention and security with the customer and their compliance team first. I would also point out false matches and spoofing risk, and propose a lower-risk option such as authenticating with a PIN or a one-time code."
      }
    ],
    "keywords": [
      "diarization",
      "speaker identification",
      "voice embedding",
      "channel separation",
      "DER",
      "overlap",
      "clustering",
      "biometric data"
    ],
    "relatedTopics": [
      "speech-to-text",
      "speech-recognition-fundamentals",
      "call-recording-and-consent",
      "telephony-integrations",
      "voice-agent-testing"
    ]
  },
  {
    "id": "webrtc-fundamentals",
    "title": "WebRTC fundamentals",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): How browsers and apps set up low-delay audio over UDP: signaling, SDP offer/answer, ICE with STUN and TURN, and how connections fail.",
    "explanation": "**WebRTC** is a set of browser APIs and protocols for real-time audio, video and data between endpoints, with built-in encryption, echo cancellation and congestion control. A WebRTC call is two pieces: **signaling** to agree on how to connect, and **media transport** to carry the audio.\n\n**Signaling is not part of WebRTC.** Commonly a WebSocket or HTTP. The peers exchange **SDP** (Session Description Protocol) text: an **offer** from one side lists codecs, media types and security fingerprints, and the **answer** picks from it. They also exchange **ICE candidates**, which are possible network addresses to reach each peer.\n\n**ICE** (Interactive Connectivity Establishment) tries candidate pairs and picks one that works. Candidate types, best first: **host** (a local address), **srflx** (server-reflexive: the public address learned from a **STUN** server) and **relay** (an address on a **TURN** server that forwards media). Strict NATs and firewalls that block UDP force TURN, which costs bandwidth and delay but is needed in production.\n\n**Media** is typically **Opus** audio in **RTP** over UDP, protected by **DTLS-SRTP**. UDP is used because a late packet is useless in live speech; losing one is better than waiting for it. A server-side voice agent is just another peer, often a media server or SDK.\n\n**What actually goes wrong in production:**\n- **Works on Wi-Fi at the office, fails on customer networks:** no TURN, or TURN only on UDP. Fix: TURN over UDP, TCP and TLS on 443, tested behind a restrictive firewall.\n- **Silent call after a network change:** the phone switched from Wi-Fi to cellular and ICE went to failed. Fix: ICE restart.\n- **One-way audio:** candidates arrived before the remote description was set, or autoplay was blocked. Fix: queue candidates until setRemoteDescription completes, and require a user gesture before playing.",
    "analogy": "Signaling is two people swapping phone numbers through a mutual friend; ICE is trying each number until one connects; the call itself then goes straight between them, unless a switchboard (TURN) has to pass the voices along.",
    "examples": [
      {
        "title": "How ICE picks a path (simulated)",
        "code": "const typeRank = { host: 3, srflx: 2, relay: 1 };\n\nfunction pickPair(localList, remoteList, canReach) {\n  const pairs = [];\n  for (const local of localList) {\n    for (const remote of remoteList) {\n      if (canReach(local, remote)) {\n        pairs.push({ local, remote, score: typeRank[local.type] * 10 + typeRank[remote.type] });\n      }\n    }\n  }\n  return pairs.sort((a, b) => b.score - a.score)[0] ?? null;\n}\n\nconst local = [{ type: \"host\" }, { type: \"srflx\" }, { type: \"relay\" }];\nconst remote = [{ type: \"host\" }, { type: \"srflx\" }, { type: \"relay\" }];\n\nconst sameLan = () => true;\nconst symmetricNat = (l, r) => l.type === \"relay\" || r.type === \"relay\";\nconst nothing = () => false;\n\nfor (const [name, reach] of [[\"same LAN\", sameLan], [\"symmetric NAT\", symmetricNat], [\"blocked\", nothing]]) {\n  const best = pickPair(local, remote, reach);\n  console.log(name, \"->\", best ? `${best.local.type}/${best.remote.type}` : \"fail\");\n}",
        "explanation": "A toy model of candidate pairing: direct paths (host, srflx) score higher than relay, and only pairs that can actually reach each other are considered. On a shared LAN it picks host/host; when direct paths are blocked it falls back to relay; with nothing reachable the connection fails. Runs offline with Node.",
        "walkthrough": [
          {
            "code": "const typeRank = { host: 3, srflx: 2, relay: 1 };",
            "explanation": "Direct candidates are preferred; relay is the last resort because it costs bandwidth and delay."
          },
          {
            "code": "if (canReach(local, remote))",
            "explanation": "Only pairs that pass a connectivity check count. Here a stub function stands in for real STUN checks."
          },
          {
            "code": "score: typeRank[local.type] * 10 + typeRank[remote.type]",
            "explanation": "Rank each pair by how direct it is."
          },
          {
            "code": ".sort((a, b) => b.score - a.score)[0] ?? null",
            "explanation": "Take the best working pair, or null if none works."
          },
          {
            "code": "symmetricNat = (l, r) => l.type === \"relay\" || r.type === \"relay\"",
            "explanation": "Behind hard NATs only relayed paths work, so TURN is what saves the call."
          }
        ]
      },
      {
        "title": "Failure case: signaling plus ICE restart (browser sketch, not run)",
        "code": "function connect(signaling, iceServers) {\n  const pc = new RTCPeerConnection({ iceServers });\n  let restarts = 0;\n  pc.onicecandidate = ({ candidate }) => {\n    if (candidate) signaling.send({ candidate });\n  };\n  pc.oniceconnectionstatechange = async () => {\n    if (pc.iceConnectionState === \"failed\" && restarts++ < 2) {\n      pc.restartIce();\n      await pc.setLocalDescription(await pc.createOffer({ iceRestart: true }));\n      signaling.send({ description: pc.localDescription });\n    }\n  };\n  signaling.onmessage = async ({ description, candidate }) => {\n    if (description) {\n      await pc.setRemoteDescription(description);\n      if (description.type === \"offer\") {\n        await pc.setLocalDescription(await pc.createAnswer());\n        signaling.send({ description: pc.localDescription });\n      }\n    } else if (candidate) {\n      await pc.addIceCandidate(candidate);\n    }\n  };\n  return pc;\n}",
        "explanation": "Browser code, syntax-checked but not run (it needs a browser and a signaling server). It sends candidates as they appear, answers offers, and on a failed ICE state retries up to twice with an ICE restart."
      }
    ],
    "howItWorks": "**Setup flow:** the caller creates an RTCPeerConnection with STUN and TURN servers, adds the microphone track, creates an offer and sets it as the local description, and sends it through signaling. The callee sets it as the remote description, creates an answer, sets it locally and sends it back. Both sides trickle ICE candidates through signaling; ICE selects a pair, DTLS completes the handshake, and audio flows.\n\n**While running:** the stack handles jitter buffering, Opus and bandwidth estimation. Debug with connection state events and `getStats()` (round-trip time, loss, jitter). Issue short-lived TURN credentials from your backend.",
    "diagram": "A <--offer/answer/candidates--> signaling <--> B\nA <==== Opus/RTP/DTLS-SRTP over UDP ====> B\n        (via TURN relay when direct fails)",
    "whyItExists": "Browsers needed real-time media without plugins, and NATs and firewalls make direct connections hard; WebRTC bundles encryption, NAT traversal and media handling into a standard. Audio over WebSocket is simpler but rides on TCP, where one lost packet delays all that follow.",
    "whenToUse": "Use WebRTC when end users speak from browsers or mobile apps and delay and loss tolerance matter.",
    "whenNotToUse": "For server-to-server streaming to an STT provider, a WebSocket is simpler and enough. For phone calls, use telephony (SIP, a carrier API) with a bridge; do not expect WebRTC to reach the phone network alone.",
    "commonMistakes": [
      "Shipping with STUN only, then discovering a share of real customer networks cannot connect without TURN.",
      "Hard-coding TURN credentials in client code instead of issuing short-lived ones from a backend.",
      "Adding ICE candidates before the remote description is set, which throws or is silently lost.",
      "Not handling the disconnected and failed states, so a network switch ends the call quietly.",
      "Forgetting browsers block audio playback until a user gesture."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the offer/answer/candidate exchange between two peers and a signaling server. Label what is sent over signaling, what goes over UDP, and where STUN and TURN each appear."
      },
      {
        "difficulty": "Medium",
        "prompt": "Build an in-memory signaling object (two queues) and an offer/answer function pair against a fake peer connection class, so message order can be unit-tested without a browser."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a browser page that connects the microphone to a local echo peer (two RTCPeerConnection objects on the same page) and prints the selected candidate type and round-trip time from getStats()."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: block UDP, drop TURN, switch networks mid-call, deliver candidates before the answer. Record the state sequence for each, then add TURN over TLS, ICE restart and candidate queuing."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page connectivity runbook for 'caller cannot connect or has one-way audio'. Include required ports, reading ICE and stats data, confirming TURN works, and when to escalate to the customer's network team."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What do STUN and TURN do?",
        "answer": "STUN lets a client learn its public address so the peer can reach it directly. TURN relays media through a server when no direct path exists. STUN is cheap and covers many cases; TURN is needed for strict NATs and firewalls but costs bandwidth and adds delay."
      },
      {
        "question": "Why does WebRTC not define signaling?",
        "answer": "Applications differ in how they find peers and authenticate, so the standard leaves exchange of SDP and candidates to you, commonly over a WebSocket. That is flexible but means you must design and secure it yourself."
      },
      {
        "question": "Why use UDP for real-time audio?",
        "answer": "In live speech a packet that arrives late is useless, so waiting for retransmission just adds delay. With UDP you accept some loss and cover it with concealment and forward error correction. TCP would stall everything behind a lost segment."
      },
      {
        "question": "Scenario: it works for most users, but one corporate customer cannot connect. What do you do?",
        "answer": "Suspect UDP being blocked. Check ICE states and gathered candidate types, confirm TURN is reachable, and offer TURN over TCP/TLS on 443. If still blocked, ask their network team to allow the ports."
      },
      {
        "question": "A call drops silently when a user walks from Wi-Fi to cellular. What is the fix?",
        "answer": "Listen for the disconnected and failed ICE states and trigger an ICE restart through signaling, with a retry limit and a visible reconnecting indication. Add a timeout after which the app ends the call cleanly."
      },
      {
        "question": "Would you build the voice agent on raw WebRTC or a media platform?",
        "answer": "For production I would usually choose a media server or provider SDK that handles SFU, TURN, recording, scaling and reconnects, because those are costly to build correctly. Raw peer connections suit prototypes and simple one-to-one cases."
      }
    ],
    "keywords": [
      "WebRTC",
      "signaling",
      "SDP",
      "ICE",
      "STUN",
      "TURN",
      "Opus",
      "DTLS-SRTP"
    ],
    "relatedTopics": [
      "streaming-audio",
      "websocket-audio-streaming",
      "audio-formats-and-codecs",
      "telephony-integrations",
      "call-failure-recovery"
    ]
  },
  {
    "id": "websocket-audio-streaming",
    "title": "WebSocket audio streaming",
    "level": "beginner",
    "description": "Voice AI: using a WebSocket to stream audio to and from a server, the common choice for voice agent backends.",
    "explanation": "A **WebSocket** is one long-lived, two-way connection over TCP, opened with an HTTP upgrade handshake. After that, either side can send **messages** (text or binary) at any time. A voice backend uses one socket per call: caller audio flows in, transcripts, events and reply audio flow out, all on the same connection.\n\n**What goes on the wire.** Telephony providers (Twilio Media Streams is the well-known example) commonly send JSON text messages with base64 audio inside, plus `start`, `media`, `mark` and `stop` style events. Direct STT/TTS or realtime-model APIs often accept raw binary frames instead, which avoids the roughly 33 percent base64 size overhead. Formats and event names vary by provider.\n\n**Audio math you must know.** PCM audio is a stream of samples. 8 kHz 8-bit mu-law (telephone audio) is 8000 bytes per second, so a 20 ms frame is 160 bytes. 16 kHz 16-bit mono PCM is 32,000 bytes per second, so 20 ms is 640 bytes. Providers choose frame sizes; your code should buffer arbitrary chunks into the frame size the next stage expects, never assume one message equals one frame.\n\n**TCP is the catch.** A WebSocket gives ordered, reliable delivery, which is great for correctness and bad for real time: one lost packet stalls everything behind it (head-of-line blocking), so latency spikes instead of audio dropping. That is why browsers and phones use WebRTC (UDP) for the last mile.\n\n**What actually goes wrong in production**\n- **Slow consumer.** STT or the network falls behind, the send buffer grows, and audio arrives seconds late. Bound the queue and drop the oldest frames (or fail the call) instead of buffering forever; watch `bufferedAmount` in the browser or the writable-buffer size in Node.\n- **Silent disconnect.** Load balancers and NATs kill idle connections; a half-open socket looks alive. Use ping/pong heartbeats with a timeout, and have a reconnect-or-end-call policy.\n- **Format drift.** Mixing sample rates (8 kHz in, 16 kHz expected) gives chipmunk audio and bad transcripts. Validate the format from the `start` event.",
    "analogy": "A WebSocket is a phone line that stays open between two buildings: either side can talk whenever they like, but if one word gets garbled, everyone waits until it is repeated.",
    "examples": [
      {
        "title": "Re-frame arbitrary chunks into 20 ms frames",
        "language": "javascript",
        "code": "function makeFramer(frameBytes) {\n  let pending = Buffer.alloc(0);\n  return function push(chunk) {\n    pending = Buffer.concat([pending, chunk]);\n    const frames = [];\n    while (pending.length >= frameBytes) {\n      frames.push(pending.subarray(0, frameBytes));\n      pending = pending.subarray(frameBytes);\n    }\n    return frames;\n  };\n}\n\nconst framer = makeFramer(160);\nconst messages = [];\nfor (const size of [100, 300, 60, 160]) {\n  for (const frame of framer(Buffer.alloc(size, 0xff))) {\n    messages.push(JSON.stringify({ event: \"media\", payload: frame.toString(\"base64\") }));\n  }\n}\nconsole.log(\"messages:\", messages.length);\nconsole.log(\"bytes per payload:\", Buffer.from(JSON.parse(messages[0]).payload, \"base64\").length);\nconsole.log(\"ms per frame:\", (160 / 8000) * 1000);",
        "explanation": "Runnable with node, no network. Network chunks arrive in uneven sizes; this buffers them into the fixed 160-byte frames (20 ms of 8 kHz mu-law) and wraps each as a provider-style JSON media message.",
        "walkthrough": [
          {
            "code": "function makeFramer(frameBytes) {\n  let pending = Buffer.alloc(0);",
            "explanation": "The framer keeps leftover bytes between calls, because a chunk rarely ends on a frame boundary."
          },
          {
            "code": "pending = Buffer.concat([pending, chunk]);",
            "explanation": "Append the new chunk to whatever was left over from last time."
          },
          {
            "code": "while (pending.length >= frameBytes) {\n  frames.push(pending.subarray(0, frameBytes));\n  pending = pending.subarray(frameBytes);\n}",
            "explanation": "Cut off as many complete frames as are available and keep the remainder."
          },
          {
            "code": "JSON.stringify({ event: \"media\", payload: frame.toString(\"base64\") })",
            "explanation": "Telephony-style gateways commonly carry audio as base64 inside JSON; the exact schema varies by provider."
          }
        ]
      },
      {
        "title": "Failure case: bounded send queue for a slow consumer",
        "language": "javascript",
        "code": "class SendQueue {\n  constructor(maxFrames) {\n    this.maxFrames = maxFrames;\n    this.frames = [];\n    this.dropped = 0;\n  }\n  push(frame) {\n    this.frames.push(frame);\n    while (this.frames.length > this.maxFrames) {\n      this.frames.shift();\n      this.dropped++;\n    }\n  }\n  drain(count) {\n    return this.frames.splice(0, count);\n  }\n}\n\nconst queue = new SendQueue(25);\nlet sent = 0;\nfor (let tick = 0; tick < 100; tick++) {\n  for (let i = 0; i < 5; i++) queue.push({ seq: tick * 5 + i });\n  if (tick % 10 < 3) sent += queue.drain(5).length;\n}\nconsole.log(\"sent:\", sent, \"dropped:\", queue.dropped, \"queued:\", queue.frames.length);\nconsole.log(\"oldest queued seq:\", queue.frames[0].seq, \"newest:\", queue.frames.at(-1).seq);\nconsole.log(\"max lag ms:\", queue.maxFrames * 20);",
        "explanation": "Runnable with node. The producer emits 5 frames per tick but the socket only drains in short bursts. Rather than let lag grow without limit, the queue keeps only the newest 25 frames (500 ms) and counts what it dropped, which you should export as a metric."
      }
    ],
    "howItWorks": "1. The provider (or browser) opens `wss://your-host/stream`; your server accepts and reads a start event that states encoding, sample rate and a call id.\n2. Inbound frames are decoded, re-framed, and pushed to streaming STT; transcript events go to the agent logic.\n3. Reply audio from TTS is chunked into frames and written back with the same call id.\n4. A heartbeat and a close handler tear down STT and TTS sessions so nothing leaks when the call ends.",
    "whyItExists": "Plain HTTP request/response cannot push audio continuously in both directions, and polling adds delay. WebSockets give a simple, widely supported duplex channel that works through most proxies, which is why telephony and speech vendors adopt them. The trade-off versus WebRTC is simplicity and server-friendliness against TCP's latency under loss.",
    "whenToUse": "Use WebSockets between a telephony gateway or your backend and STT, TTS or realtime-model services, and for browser demos where a little jitter is acceptable. They are the default for server-side voice pipelines because libraries, load balancers and debugging tools all understand them.",
    "whenNotToUse": "For browser or mobile microphones on lossy networks, prefer WebRTC: UDP, built-in jitter buffering, echo cancellation and congestion control. For one-shot transcription of a finished file, a normal HTTP upload is simpler than a socket.",
    "commonMistakes": [
      "Assuming one WebSocket message equals one audio frame; network and provider chunking vary, so always re-frame.",
      "Unbounded send buffers: a slow STT turns into minutes of lag and memory growth instead of a visible error.",
      "No heartbeat or idle timeout, so dead sockets keep billing STT/TTS sessions until the provider times out.",
      "Mixing up sample rate, bit depth or encoding between stages; the symptom is garbled audio or empty transcripts, not an exception.",
      "Not cleaning up on close: forgetting to end the STT stream and cancel pending TTS leaks sessions and cost."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Compute bytes per 20 ms frame for 8 kHz mu-law, 16 kHz 16-bit mono PCM and 24 kHz 16-bit mono PCM. Explain in two sentences why TCP head-of-line blocking hurts live voice."
      },
      {
        "difficulty": "Medium",
        "prompt": "Using the Node `ws` package or the built-in WebSocket client in a scratch project, write an echo server that re-frames inbound binary data into 20 ms frames and sends it back; print the frame count."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a fake telephony gateway script that streams a generated sine tone as JSON media messages to your server, which reports transcripts-per-second of frames received and out-of-order or missing sequence numbers."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: pause the server's reads for 5 seconds, kill the connection without a close frame, and send a start event with the wrong sample rate. Show what each does to latency, memory and cost, then add a bounded queue, heartbeat and format validation."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for 'audio is delayed or choppy on live calls': metrics to check (queue depth, dropped frames, ping RTT, STT lag), the decision tree, and provider contacts."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why are WebSockets common for voice agent backends even though audio is real time?",
        "answer": "They give a simple, ordered, duplex channel that telephony and speech vendors already support and that passes through ordinary infrastructure. For server-to-server paths the network is usually clean, so TCP's drawbacks rarely bite. For end-user devices on bad networks you would switch to WebRTC."
      },
      {
        "question": "A caller says the agent 'lags more and more as the call goes on'. What is your hypothesis?",
        "answer": "A queue is growing: a slow consumer (STT, event loop blocked, or a constrained network) with an unbounded buffer. I would check queue depth and send-buffer size over time and event loop lag. The fix is to find the slow stage, bound the buffer, and drop or fail rather than accumulate delay."
      },
      {
        "question": "Binary frames or base64 JSON for audio?",
        "answer": "Binary avoids the base64 overhead of about a third and extra CPU, so use it where the API allows. Telephony gateways often dictate base64 JSON, so you adapt at the edge. "
      },
      {
        "question": "How do you detect a dead connection?",
        "answer": "Send periodic ping frames and expect pongs within a timeout, and also monitor that audio frames keep arriving at the expected rate. On timeout, end the call or reconnect depending on the product, and always release STT and TTS sessions."
      },
      {
        "question": "How would you make the stream resilient to a short disconnect?",
        "answer": "Use a call id and a sequence number so the server can resume the same session if the provider supports reconnecting. Otherwise decide explicitly: end the call cleanly, or hand off to a human."
      },
      {
        "question": "What would you log without storing sensitive audio?",
        "answer": "Call id, format, frame counts, drops, queue depth, stage timestamps and close codes. Store audio only with consent and retention rules."
      }
    ],
    "relatedTopics": [
      "streaming-audio",
      "webrtc-fundamentals",
      "telephony-integrations",
      "audio-formats-and-codecs"
    ],
    "keywords": [
      "WebSocket",
      "audio frames",
      "mu-law",
      "backpressure",
      "heartbeat",
      "base64"
    ]
  },
  {
    "id": "speech-interruption-handling",
    "title": "Speech interruption handling",
    "level": "beginner",
    "description": "Voice AI: what the agent does when a person talks over it, often called barge-in.",
    "explanation": "**Barge-in** is the caller speaking while the agent is still talking. People interrupt to correct, to skip ahead, or just to say \"yes\". An agent that finishes its paragraph anyway feels broken; one that stops at every cough feels jumpy. The job is to stop quickly when the interruption is real and keep going when it is not.\n\n**Pieces involved.** (1) **VAD**, voice activity detection, flags frames that contain speech. (2) A policy that decides the speech is a real interruption. (3) A **cancel path**: stop playback, drop queued audio, cancel the in-flight TTS and LLM requests. (4) **Context repair**: the conversation history must record only what the user actually heard, not the full reply the model generated.\n\n**Why context repair matters.** The LLM may have produced 40 words while TTS had only played 12 when the user cut in. If you store all 40, the model later believes it already told the user things they never heard. Commonly you estimate the played portion from playback timing or provider word timestamps, truncate the assistant message there, and mark it as interrupted.\n\n**Echo is the hidden enemy.** If the agent's own voice leaks back into the caller's microphone (speakerphone, bad line), VAD will hear speech and the agent interrupts itself. Mitigations: acoustic echo cancellation on the client or gateway, higher thresholds while the agent speaks, and requiring a minimum duration of speech before cutting off.\n\n**What actually goes wrong in production**\n- **False barge-in.** \"Uh-huh\" or a cough stops the agent mid-sentence. Require a minimum speech duration (commonly a couple hundred milliseconds), optionally a minimum word count from STT, and treat short backchannels as non-interrupting.\n- **Zombie audio.** After cancel, TTS chunks already in flight still arrive and play. Tag all work with a turn or generation id and discard anything from an old turn.\n- **Telephony buffering.** The gateway has already buffered a second of your audio, so the caller keeps hearing the old reply after you stop sending. Send a clear or flush command if the provider offers one.",
    "analogy": "Like a polite person in conversation: when you start talking they stop mid-sentence, but they do not stop because someone coughed, and afterwards they remember where they were cut off.",
    "examples": [
      {
        "title": "Barge-in controller with minimum speech duration",
        "language": "javascript",
        "code": "class BargeIn {\n  constructor({ minSpeechMs = 200 } = {}) {\n    this.minSpeechMs = minSpeechMs;\n    this.speechMs = 0;\n    this.playing = null;\n  }\n  startReply(words, msPerWord) {\n    this.playing = { words, msPerWord, startedAt: 0 };\n  }\n  onFrame(isSpeech, frameMs, nowMs) {\n    this.speechMs = isSpeech ? this.speechMs + frameMs : 0;\n    if (!this.playing || this.speechMs < this.minSpeechMs) return null;\n    const { words, msPerWord, startedAt } = this.playing;\n    const spoken = Math.min(words.length, Math.floor((nowMs - startedAt) / msPerWord));\n    this.playing = null;\n    this.speechMs = 0;\n    return { cancelled: true, heardByUser: words.slice(0, spoken).join(\" \") };\n  }\n}\n\nconst b = new BargeIn();\nb.startReply(\"Your order ships on Tuesday and arrives Friday\".split(\" \"), 300);\nconst pattern = [...Array(30).fill(false), ...Array(15).fill(true)];\npattern.forEach((isSpeech, i) => {\n  const result = b.onFrame(isSpeech, 20, (i + 1) * 20);\n  if (result) console.log(\"barge-in at\", (i + 1) * 20, \"ms:\", result);\n});",
        "explanation": "Runnable with node, no audio needed. VAD flags arrive per 20 ms frame. The agent is cut off only after 200 ms of continuous speech, and the controller reports how many words the user plausibly heard so the history can be truncated.",
        "walkthrough": [
          {
            "code": "this.speechMs = isSpeech ? this.speechMs + frameMs : 0;",
            "explanation": "Count consecutive speech time; any silent frame resets it, so a single noisy frame never triggers."
          },
          {
            "code": "if (!this.playing || this.speechMs < this.minSpeechMs) return null;",
            "explanation": "Ignore speech when the agent is silent (that is a normal turn) and until the minimum duration is met."
          },
          {
            "code": "const spoken = Math.min(words.length, Math.floor((nowMs - startedAt) / msPerWord));",
            "explanation": "Estimate how many words were actually played from elapsed time; real systems use provider timestamps or playback marks."
          },
          {
            "code": "this.playing = null;\nthis.speechMs = 0;",
            "explanation": "Clear the playing state so the cancel happens exactly once."
          },
          {
            "code": "return { cancelled: true, heardByUser: words.slice(0, spoken).join(\" \") };",
            "explanation": "The caller of this function stops audio, cancels LLM and TTS, and stores only heardByUser in the history."
          }
        ]
      },
      {
        "title": "Failure case: discard stale audio from a cancelled turn",
        "language": "javascript",
        "code": "let generation = 0;\nconst played = [];\n\nfunction startTurn(chunks) {\n  const mine = ++generation;\n  return chunks.map((text, i) => ({\n    arrive: () => {\n      if (mine !== generation) return false;\n      played.push(text);\n      return true;\n    },\n    i,\n  }));\n}\n\nconst turnOne = startTurn([\"Sure,\", \"your balance\", \"is forty dollars.\"]);\nturnOne[0].arrive();\ngeneration++;\nconst lateResult = turnOne[1].arrive();\nconst turnTwo = startTurn([\"Okay,\", \"stopping.\"]);\nturnTwo.forEach((c) => c.arrive());\nconsole.log(\"late chunk accepted:\", lateResult);\nconsole.log(\"played:\", played.join(\" | \"));",
        "explanation": "Runnable with node. A generation counter marks which turn each audio chunk belongs to. After the interruption, the late chunk from turn one is refused while turn two plays normally; without the check it would be spoken over the new reply."
      }
    ],
    "howItWorks": "While TTS plays, VAD runs on inbound frames. When the policy fires, the agent: sends a flush to the telephony gateway, stops the local player, aborts the LLM stream and TTS request, bumps the turn id, truncates the assistant message in history to the played portion, and switches to listening. The user's speech that caused the interruption is already flowing to STT, so no words are lost.",
    "whyItExists": "Human conversation overlaps constantly, and callers expect to correct or cut off a machine as they would a person. Without barge-in, long replies trap the user and drive hang-ups. The trade-off is sensitivity: too eager and the agent stutters, too sluggish and it talks over people.",
    "whenToUse": "Use barge-in for any open-ended voice agent: support, scheduling, sales, intake. Enable it by default on phone calls where users routinely interrupt.",
    "whenNotToUse": "Disable or protect it for utterances that must not be cut off, such as legal disclosures or a consent statement, and in very noisy or echo-prone setups until echo cancellation is solid. A push-to-talk or IVR-style menu does not need it.",
    "commonMistakes": [
      "Stopping playback but not cancelling the LLM and TTS requests, so you pay for and then hear the abandoned reply.",
      "Saving the full intended reply to history instead of what was actually spoken.",
      "Triggering on any VAD hit with no minimum duration, so coughs and \"mm-hm\" derail the agent.",
      "Ignoring echo from the agent's own audio, which makes the agent interrupt itself.",
      "Forgetting the gateway's audio buffer, so audio keeps playing after you think you stopped."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the sequence of events for a barge-in, from the user's first syllable to the agent listening. Mark which steps cancel work and which repair history."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the BargeIn class to ignore backchannels: only interrupt if STT text has at least two words or speech exceeds 600 ms. Test with feeds for 'uh-huh' and 'wait, that is wrong'."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a text-mode simulator where a fake TTS prints words at 300 ms each and stdin lines act as interruptions; it must print the truncated history after each interruption."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject late TTS chunks after cancel, an echo loop (agent audio fed back as VAD input), and a double barge-in within 100 ms. Show the failure of each, then fix with turn ids, an echo-aware threshold and an idempotent cancel."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a decision record for barge-in policy: minimum speech duration, disclosure exceptions, history truncation method and metrics (interruption rate, false-interrupt rate). Include how you would tune it from call recordings."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What must happen when a user interrupts?",
        "answer": "Stop playback and flush any buffered audio, including at the telephony gateway, cancel the in-flight LLM and TTS work, and keep capturing the user's speech for STT. Then truncate the assistant turn in history to what was actually played. Missing any one of these produces overlap, wasted cost or a confused model."
      },
      {
        "question": "How do you tell a real interruption from a backchannel like 'uh-huh'?",
        "answer": "Combine duration, STT text and context: short speech with one or two filler words does not interrupt, while a longer utterance or a keyword like 'stop' does. This is tunable and domain-specific, so measure false interrupts on real calls. Models trained for turn-taking can help but add complexity."
      },
      {
        "question": "Why is the played portion hard to know and what do you do?",
        "answer": "Audio is generated faster than it plays and buffers exist at several layers. Use provider playback marks or word timestamps where available, otherwise estimate from playback time. An approximation is fine as long as you truncate conservatively."
      },
      {
        "question": "The agent keeps interrupting itself on speakerphone calls. Debug it.",
        "answer": "Suspect echo: the agent's audio re-enters the microphone and VAD reads it as the user. Check whether echo cancellation is on, raise the threshold or minimum duration while the agent speaks, and compare the inbound audio against outbound to confirm. Fixing it at the source beats thresholds alone."
      },
      {
        "question": "Where would you not allow barge-in?",
        "answer": "Required legal or safety statements and consent prompts, where the caller must hear the whole thing. Make that an explicit per-utterance flag rather than a global setting."
      },
      {
        "question": "How do you test barge-in without humans on the phone?",
        "answer": "Scripted audio files with known interruption offsets, plus a simulated TTS clock, assert time-to-stop and the truncated history. Add adversarial cases: noise, echo, double interruption. Finish with a few real calls, since synthetic tests miss real acoustics."
      }
    ],
    "relatedTopics": [
      "voice-activity-detection",
      "conversational-turn-detection",
      "text-to-speech",
      "websocket-audio-streaming"
    ],
    "keywords": [
      "barge-in",
      "interruption",
      "VAD",
      "echo cancellation",
      "turn id",
      "backchannel"
    ]
  },
  {
    "id": "conversational-turn-detection",
    "title": "Conversational turn detection",
    "level": "beginner",
    "description": "Voice AI: deciding when the user has finished their turn so the agent can reply, without cutting them off or waiting too long.",
    "explanation": "**Turn detection** (also called endpointing) decides the moment the user is done and the agent should answer. It is the largest single lever on how natural a voice agent feels, because every millisecond of waiting is added to the response delay, and every premature reply cuts the caller off.\n\n**The trade-off is fixed.** A short silence timeout (say 400 ms) responds fast but interrupts people who pause to think or read out a number. A long one (say 1.5 s) rarely interrupts but makes every reply feel slow. No single timeout is right for both \"yes\" and \"my card number is...\".\n\n**Better signals.** (1) Silence from VAD: a necessary but weak signal. (2) **Semantics**: does the transcript look complete? Trailing \"and\", \"my\", a comma, or a half-read number suggest more is coming; a full sentence with a period or a short \"yes\" suggests done. (3) **Context**: after the agent asks for a phone number, wait longer; after a yes/no question, answer fast. (4) **Trained models** that predict end of turn from audio or text exist as libraries and vendor features; they improve on rules but add latency and cost, so measure them.\n\n**Practical design.** Use two thresholds: a short one when the transcript looks complete, a long one when it looks open, plus a hard cap so the agent never waits forever. Some systems also start the LLM speculatively on the short threshold and cancel it if the user keeps talking, trading compute for latency.\n\n**What actually goes wrong in production**\n- **Number dictation.** Callers pause between digit groups, the agent jumps in after the first group. Raise the wait when the question expects digits or when the transcript ends in a digit.\n- **Noisy lines.** Background noise or a TV keeps VAD in speech, so the turn never ends. Use a maximum turn length and noise-adaptive thresholds.\n- **STT lag.** The final transcript arrives after the silence decision, so the semantic check uses stale text. Use partial transcripts and wait for a final result when stakes are high.",
    "analogy": "Like knowing when a friend has finished a story: a pause could be a breath, a search for a word, or the end, and you judge from the pause and from whether the sentence sounded finished.",
    "examples": [
      {
        "title": "Silence-timeout endpointing over energy frames",
        "language": "javascript",
        "code": "function endpoint(frames, { silenceMs, frameMs = 20, threshold = 0.02 }) {\n  let heardSpeech = false;\n  let quietMs = 0;\n  for (let i = 0; i < frames.length; i++) {\n    if (frames[i] >= threshold) {\n      heardSpeech = true;\n      quietMs = 0;\n    } else if (heardSpeech) {\n      quietMs += frameMs;\n      if (quietMs >= silenceMs) return (i + 1) * frameMs;\n    }\n  }\n  return null;\n}\n\nconst loud = (n) => Array(n).fill(0.1);\nconst quiet = (n) => Array(n).fill(0.001);\nconst call = [...loud(20), ...quiet(30), ...loud(25), ...quiet(60)];\nfor (const silenceMs of [400, 700, 1000]) {\n  console.log(silenceMs + \"ms timeout ends turn at\", endpoint(call, { silenceMs }), \"ms\");\n}\nconsole.log(\"user really finished speaking at\", (20 + 30 + 25) * 20, \"ms\");",
        "explanation": "Runnable with node. Frames are per-20 ms energy values. The caller pauses for 600 ms mid-answer and then finishes. A 400 ms timeout fires at 800 ms, in the middle of the pause (a cut-off). 700 ms and 1000 ms survive the pause but respond later.",
        "walkthrough": [
          {
            "code": "if (frames[i] >= threshold) {\n  heardSpeech = true;\n  quietMs = 0;",
            "explanation": "Energy above a threshold counts as speech and resets the silence counter."
          },
          {
            "code": "} else if (heardSpeech) {\n  quietMs += frameMs;",
            "explanation": "Silence only counts after the user has started talking; leading silence is not an end of turn."
          },
          {
            "code": "if (quietMs >= silenceMs) return (i + 1) * frameMs;",
            "explanation": "When silence reaches the timeout, return the time the turn was declared over."
          },
          {
            "code": "for (const silenceMs of [400, 700, 1000]) {",
            "explanation": "Trying several timeouts on the same audio shows the speed versus interruption trade-off directly."
          },
          {
            "code": "console.log(\"user really finished speaking at\", (20 + 30 + 25) * 20, \"ms\");",
            "explanation": "Compare against the true end: the extra delay after 1500 ms is the cost of each timeout."
          }
        ]
      },
      {
        "title": "Failure case: wait longer when the transcript looks unfinished",
        "language": "javascript",
        "code": "const OPEN_ENDINGS = /(\\b(and|but|so|because|my|the|is|at|to|or)|[,:]|\\d)$/i;\n\nfunction waitMs(transcript, { base = 500, extended = 1500 } = {}) {\n  const text = transcript.trim();\n  if (text === \"\") return extended;\n  return OPEN_ENDINGS.test(text) ? extended : base;\n}\n\nfunction decide(transcript, quietMs) {\n  return quietMs >= waitMs(transcript) ? \"respond\" : \"wait\";\n}\n\nconst cases = [\n  [\"My account number is 4 8 1\", 800],\n  [\"My account number is 4 8 1 7 2 9\", 800],\n  [\"I want to cancel my\", 800],\n  [\"I want to cancel my order.\", 800],\n  [\"I want to cancel my\", 1600],\n  [\"\", 800],\n];\nfor (const [text, quiet] of cases) {\n  console.log(JSON.stringify(text), quiet + \"ms ->\", decide(text, quiet));\n}",
        "explanation": "Runnable with node. A rule-based semantic check chooses a 500 ms or 1500 ms wait. Unfinished phrases (trailing connectors, commas, digits) get the longer wait, so \"I want to cancel my\" is held at 800 ms of silence while a complete sentence is answered. Regex rules like this are brittle and English-only."
      }
    ],
    "howItWorks": "On every audio frame, VAD updates a silence timer. On every partial transcript, a classifier or rule set labels the text complete or open. The endpointer picks the threshold from that label and from dialogue context (what the agent just asked), and when silence exceeds it, emits an end-of-turn event. A maximum utterance length and a minimum speech length guard against noise.",
    "whyItExists": "Silence alone cannot distinguish a thinking pause from a finished thought, and humans do this effortlessly with grammar and context. Endpointing logic approximates that so the agent is neither rude nor sluggish.",
    "whenToUse": "Tune turn detection for every voice agent, and invest in semantic or model-based detection when calls involve dictation, long answers, or hesitant speakers such as elderly callers or non-native speakers.",
    "whenNotToUse": "A simple fixed timeout is enough for short command-and-control flows or menus with constrained answers. Do not add a trained model when a two-threshold rule and context hints meet your latency and accuracy targets.",
    "commonMistakes": [
      "Using one silence timeout everywhere and never revisiting it with real call data.",
      "Counting leading silence or noise as part of the turn, so the turn never starts or never ends.",
      "Reading numbers, emails or addresses with the same wait as yes/no answers.",
      "Deciding from stale partial transcripts without waiting for the final result.",
      "No maximum turn length, so a TV in the background locks the call in listening forever."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List three cases where a 700 ms pause does not mean the user is done and three where it does. Classify each by which signal (silence, text, context) reveals it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend decide() to take the last agent question type ('yesno', 'digits', 'open') and pick base and extended waits per type. Unit-test five inputs per type."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: replay recorded or synthetic energy traces for 10 utterances (some with mid-sentence pauses) through endpoint() and plot cut-off rate versus mean added delay for timeouts from 300 ms to 1500 ms."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: feed constant background noise, a speaker who pauses 1.2 s between digit groups, and a late final transcript. Show the failure of each and add a max turn length, digit-aware waiting and a wait-for-final rule."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page tuning guide: the metrics (cut-off rate, added delay, p95 turn gap), how to label cut-offs from call recordings, the knobs and safe defaults, and when to escalate to a model-based detector."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is a fixed silence timeout a poor turn detector?",
        "answer": "Pauses mean different things in different contexts, so any single value is too slow for quick answers or too fast for hesitant ones. Short timeouts interrupt, long ones add delay to every turn. Context and text-based signals let you use a short wait when it is safe and a long wait when it is not."
      },
      {
        "question": "How do you use the transcript for turn detection?",
        "answer": "Label the partial transcript as complete or open using rules or a small model, for example trailing conjunctions, commas or half-spoken digits mean open. Choose a longer wait for open text. Be aware partials can lag and be revised, so cap the wait and favour the final transcript when it is cheap."
      },
      {
        "question": "What is speculative generation and when is it worth it?",
        "answer": "Start the LLM on the short threshold and cancel it if the user resumes speaking. It hides latency when the guess is right, but burns tokens and complicates cancellation. It is worth it when latency is critical and the early guess is usually correct."
      },
      {
        "question": "Callers dictating phone numbers get cut off. What do you change?",
        "answer": "Condition the wait on the question: after asking for digits, extend the timeout and treat a trailing digit as open. Add confirmation read-back as a safety net. Verify with recorded dictation samples that the cut-off rate drops."
      },
      {
        "question": "How would you measure whether turn detection is good?",
        "answer": "Track cut-off rate (user resumed speaking right after the agent started), added delay after true end of speech, and user-reported or labelled bad turns. Sample real calls and label them, since both numbers matter and trade against each other."
      },
      {
        "question": "When would you choose a trained end-of-turn model?",
        "answer": "When rule-based tuning plateaus: lots of hesitant speech, multiple languages, or high cost of cut-offs. Evaluate its added inference latency, language coverage and cost against a tuned two-threshold baseline on your own recordings before adopting it."
      }
    ],
    "relatedTopics": [
      "voice-activity-detection",
      "speech-interruption-handling",
      "speech-to-text",
      "voice-agent-latency"
    ],
    "keywords": [
      "endpointing",
      "end of turn",
      "silence timeout",
      "VAD",
      "partial transcript",
      "cut-off"
    ]
  },
  {
    "id": "voice-agent-latency",
    "title": "Voice-agent latency",
    "level": "beginner",
    "description": "Voice AI: where delay comes from in a voice agent and how to measure and reduce it.",
    "explanation": "In a voice agent the user hears nothing until every step has finished. The gap between the user stopping and the agent's first audio is the **response latency**, and it dominates how the agent feels. As a rough rule of thumb in conversation design, people expect replies within about a second, and noticeable delays past a couple of seconds feel like the line dropped. Treat these as targets to test, not laws.\n\n**The pipeline and its parts.**\n- **Endpointing:** waiting to be sure the user finished (often the largest fixed cost).\n- **STT finalisation:** getting the final transcript after speech ends.\n- **LLM time to first token (TTFT):** often the most variable part.\n- **TTS time to first audio:** generating the first playable chunk.\n- **Network and telephony:** hops between caller, gateway and your servers, plus audio buffering.\n\n**Measure what the user feels.** Record timestamps for each stage per turn and compute **time to first audio** from the end of user speech. Report percentiles: p50 shows typical experience, p95 shows the slow turns people remember. Averages hide the long tail, which is where LLM stalls and cold starts live.\n\n**How to reduce it.** Stream everything: stream STT partials, stream LLM tokens, and start TTS at the first sentence or clause boundary instead of waiting for the whole reply. Pick a smaller or faster model for simple turns, trim the prompt (long prompts raise TTFT), reuse warm connections to STT and TTS, host close to the telephony region, and play a short filler or acknowledgement only when work such as a tool call is genuinely slow.\n\n**What actually goes wrong in production**\n- **Tail spikes.** p50 looks fine but p95 is seconds: one slow tool call or LLM queueing. Add timeouts and fallbacks, and a spoken holding phrase for tool calls.\n- **Cold connections.** The first turn of every call pays TLS and session setup. Pre-open STT/TTS streams at call start.\n- **Hidden sequential work.** A tool call or database lookup blocks speech. Run independent work in parallel and say something while waiting.",
    "analogy": "Like a relay race: the baton cannot move faster than the slowest runner, and passing it before the runner is ready (streaming) is how you save time.",
    "examples": [
      {
        "title": "Per-stage latency breakdown with p50 and p95",
        "language": "javascript",
        "code": "function percentile(values, p) {\n  const sorted = [...values].sort((a, b) => a - b);\n  return sorted[Math.min(sorted.length - 1, Math.ceil((p / 100) * sorted.length) - 1)];\n}\n\nconst turns = [\n  { endpoint: 600, stt: 120, llmFirstToken: 400, ttsFirstAudio: 180, network: 60 },\n  { endpoint: 600, stt: 110, llmFirstToken: 450, ttsFirstAudio: 170, network: 70 },\n  { endpoint: 600, stt: 130, llmFirstToken: 380, ttsFirstAudio: 190, network: 50 },\n  { endpoint: 600, stt: 125, llmFirstToken: 2400, ttsFirstAudio: 175, network: 65 },\n];\nconst total = (t) => Object.values(t).reduce((a, b) => a + b, 0);\nconst totals = turns.map(total);\nconsole.log(\"time to first audio per turn:\", totals.join(\", \"));\nconsole.log(\"p50:\", percentile(totals, 50), \"p95:\", percentile(totals, 95));\nfor (const stage of Object.keys(turns[0])) {\n  console.log(stage.padEnd(14), \"p50\", percentile(turns.map((t) => t[stage]), 50));\n}",
        "explanation": "Runnable with node. Four turns, one with a 2.4 second LLM stall. The total hides which stage is at fault; the per-stage view points at LLM first token. With so few turns the percentile is just the worst sample: in production use hundreds of turns.",
        "walkthrough": [
          {
            "code": "function percentile(values, p) {",
            "explanation": "A small nearest-rank percentile: sort, then pick the value at the p-th position."
          },
          {
            "code": "const turns = [\n  { endpoint: 600, stt: 120, llmFirstToken: 400, ... },",
            "explanation": "Each turn records milliseconds per stage, taken from timestamps logged at each stage boundary."
          },
          {
            "code": "const total = (t) => Object.values(t).reduce((a, b) => a + b, 0);",
            "explanation": "Time to first audio is the sum of the sequential stages."
          },
          {
            "code": "console.log(\"p50:\", percentile(totals, 50), \"p95:\", percentile(totals, 95));",
            "explanation": "The median is about 1.4 s, but the p95 turn took over 3 s, so the median alone would hide the problem."
          },
          {
            "code": "for (const stage of Object.keys(turns[0])) {",
            "explanation": "Break it down per stage; if p95 of one stage dominates, that is where to work first."
          }
        ]
      },
      {
        "title": "Reduction technique: speak at the first sentence",
        "language": "javascript",
        "code": "const sleep = (ms) => new Promise((r) => setTimeout(r, ms));\nconst sentences = [\"Your refund was issued.\", \"It takes three to five days.\", \"Anything else?\"];\n\nasync function* llmTokens() {\n  for (const s of sentences) {\n    for (const word of s.split(\" \")) {\n      await sleep(30);\n      yield word + \" \";\n    }\n  }\n}\n\nasync function run(streaming) {\n  const start = Date.now();\n  let firstAudio = null;\n  let buffer = \"\";\n  const speak = async (text) => {\n    await sleep(50);\n    if (firstAudio === null) firstAudio = Date.now() - start;\n  };\n  for await (const token of llmTokens()) {\n    buffer += token;\n    if (streaming && /[.?!]\\s$/.test(buffer)) {\n      await speak(buffer);\n      buffer = \"\";\n    }\n  }\n  if (buffer) await speak(buffer);\n  return firstAudio;\n}\n\n(async () => {\n  console.log(\"wait for full reply, first audio at ~\" + Math.round((await run(false)) / 10) * 10 + \"ms\");\n  console.log(\"speak per sentence, first audio at ~\" + Math.round((await run(true)) / 10) * 10 + \"ms\");\n})();",
        "explanation": "Runnable with node using simulated timers (30 ms per token, 50 ms TTS). Waiting for the whole reply delays first audio until all tokens arrive; flushing at the first sentence boundary starts speaking after the first sentence. Naive sentence regexes are fooled by abbreviations like Dr."
      }
    ],
    "howItWorks": "Each stage is instrumented with a monotonic timestamp keyed by call id and turn id: speech end, endpoint decision, final transcript, LLM request sent, first token, first TTS byte, first byte written to the gateway. Dashboards derive stage durations and time to first audio, keep percentiles per stage, and alert on p95 regression. Streaming overlaps stages so total delay becomes the first-chunk time of each stage rather than the full time.",
    "whyItExists": "Voice has no loading spinner: silence is the only feedback, and long silence reads as failure. Latency work exists because each pipeline stage is an independent service with its own delay, and stacking them naively yields multi-second gaps. The trade-off is quality and cost against speed: smaller models and aggressive endpointing are faster but can be less accurate or more interruptive.",
    "whenToUse": "Instrument latency from the first prototype, and optimise whenever p95 time to first audio exceeds what your use case tolerates. Do it by measuring stage by stage before changing anything.",
    "whenNotToUse": "Do not trade away correctness for speed in turns where accuracy matters (confirming payments, identity), and do not optimise a stage that is not on the critical path. Asynchronous or callback-style flows (voicemail, outbound notifications) tolerate seconds.",
    "commonMistakes": [
      "Reporting average latency, which hides the p95 outliers users actually notice.",
      "Measuring from the LLM request instead of from the end of user speech, which leaves out endpointing and STT.",
      "Waiting for the full LLM reply before starting TTS.",
      "Ignoring the first-turn cold start of connections, which hurts every call's opening.",
      "Making tool calls in silence; say a short holding phrase when a lookup will take over a second."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the latency pipeline for a phone voice agent and label each stage with whether it is fixed, variable or controllable by you."
      },
      {
        "difficulty": "Medium",
        "prompt": "Write a small logger that records stage timestamps per turn and prints p50 and p95 per stage and for time to first audio, using generated data."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: a simulated agent pipeline with adjustable stage delays; implement sentence-level streaming to TTS and chart time to first audio before and after as the reply length grows."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: add a random 3 s stall to 5 percent of LLM calls, a slow tool call, and cold connections on turn one. Show the p95 effect, then add timeouts with a fallback phrase, a holding phrase, and pre-warmed connections."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page latency budget: target p50 and p95 time to first audio, a per-stage allowance, the alert thresholds, and the playbook for when a stage exceeds its budget."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Where does voice-agent latency come from?",
        "answer": "Endpointing wait, STT finalisation, LLM time to first token, TTS first audio, and network or gateway buffering, added together. The endpoint wait and LLM TTFT are usually largest, but measure rather than assume. Streaming overlaps these stages so you pay first-chunk costs rather than full-completion costs."
      },
      {
        "question": "Why p95 and not average?",
        "answer": "A few multi-second turns barely move the average but they are the moments users remember and hang up on. Percentiles expose the tail, and per-stage percentiles show which dependency causes it."
      },
      {
        "question": "How do you cut latency without hurting quality?",
        "answer": "Stream and overlap stages, trim prompts, use warm connections, place services near each other, and route simple turns to a faster model. Reducing endpoint wait is the riskiest lever because it raises the interruption rate, so tie it to cut-off metrics."
      },
      {
        "question": "A tool call takes 3 seconds mid-call. What do you do?",
        "answer": "Say a short holding phrase immediately ('One moment while I check') while the call runs, set a timeout with a graceful fallback, and where possible prefetch or parallelise the lookup. Silence of three seconds on a phone call reads as a dropped line."
      },
      {
        "question": "How would you set a latency budget?",
        "answer": "Start from the product requirement for p95 time to first audio, subtract endpointing and network, and allocate the remainder to STT, LLM and TTS based on measurements. Alert on budget breaches per stage, and revisit when you change models or providers."
      },
      {
        "question": "How do you reproduce a latency complaint from one call?",
        "answer": "Pull the per-turn stage timings by call id, find which stage spiked, and check the provider's status and your own queueing at that time."
      }
    ],
    "relatedTopics": [
      "streaming-llm-responses",
      "text-to-speech",
      "voice-observability",
      "conversational-turn-detection",
      "speech-interruption-handling"
    ],
    "keywords": [
      "latency",
      "time to first audio",
      "p95",
      "TTFT",
      "streaming",
      "latency budget"
    ]
  },
  {
    "id": "streaming-llm-responses",
    "title": "Streaming LLM responses",
    "level": "beginner",
    "description": "Voice AI: receiving LLM output token by token and passing complete sentences to TTS as soon as they are ready, while staying cancellable for interruptions.",
    "explanation": "A **token** is a small chunk of text (a word or part of one) that a language model produces. With **streaming**, the API sends tokens as they are generated, commonly over server-sent events or a WebSocket, instead of one response when generation finishes. In a voice agent this matters because latency is what the caller hears: a 3-second reply generated in full before speaking feels like a dead line, while speaking the first sentence after a few hundred milliseconds feels like conversation.\n\nThe mental model is a pipeline of three streams: LLM tokens in, **sentences** out, TTS audio frames out. The middle stage is a buffer that accumulates tokens until it sees a boundary (. ! ? followed by whitespace) and then emits the sentence immediately. Text-to-speech (TTS) needs whole phrases to get natural intonation, so a single token is too small and the full reply is too slow.\n\nDetails a senior must know:\n- **First-token latency** (time to the first token) and **time to first audio** are the numbers to measure, not total generation time.\n- **Backpressure**: if TTS or the phone line is slower than the LLM, buffer a bounded amount and stop reading, do not let memory grow.\n- **Cancellation**: when the caller interrupts (barge-in), abort the LLM request, drop buffered sentences and stop TTS. Otherwise you keep paying for tokens nobody hears.\n\n**What actually goes wrong in production:**\n- **Bad sentence splitting.** \"Dr. Lee\" or \"3.5\" is cut mid-name and the voice stops oddly. Fix: ignore known abbreviations and periods not followed by whitespace, and set a maximum buffer length so a missing period never silences the agent.\n- **The agent keeps talking after an interruption.** The LLM stream and TTS queue were never cancelled. Fix: one cancellation signal per turn shared by the LLM request, the splitter and the TTS stage, and test that audio stops within a frame or two.\n- **The stream stalls or dies mid-sentence.** Networks drop connections. Fix: a per-token timeout, then speak a short fallback line and retry once from the last complete sentence rather than replaying the whole turn.",
    "analogy": "It is a live interpreter who starts speaking each sentence as soon as it is clear, instead of waiting for the whole speech to end.",
    "examples": [
      {
        "title": "Splitting a token stream into sentences (runnable; save as .mjs)",
        "code": "async function* fakeTokens(text) {\n  for (const word of text.split(/(?<= )/)) {\n    await new Promise((resolve) => setTimeout(resolve, 20));\n    yield word;\n  }\n}\n\nasync function* sentences(tokens) {\n  let buffer = \"\";\n  for await (const token of tokens) {\n    buffer += token;\n    let match;\n    while ((match = buffer.match(/^(.+?[.!?])\\s+/s))) {\n      yield match[1];\n      buffer = buffer.slice(match[0].length);\n    }\n  }\n  if (buffer.trim()) yield buffer.trim();\n}\n\nasync function main() {\n  const start = Date.now();\n  const reply = \"Sure, I can help. Your order shipped today! It arrives on Friday.\";\n  for await (const sentence of sentences(fakeTokens(reply))) {\n    console.log(String(Date.now() - start).padStart(4), \"ms -> TTS:\", sentence);\n  }\n  console.log(String(Date.now() - start).padStart(4), \"ms -> full reply finished\");\n}\nmain();",
        "explanation": "A fake token source emits one word every 20 ms. The first sentence reaches TTS after roughly 4 words, long before the reply ends.",
        "walkthrough": [
          {
            "code": "async function* fakeTokens(text) { ... }",
            "explanation": "Stands in for the LLM stream: an async generator that yields a word at a time with a delay."
          },
          {
            "code": "buffer += token;",
            "explanation": "Tokens are appended to a buffer because a sentence arrives in pieces."
          },
          {
            "code": "buffer.match(/^(.+?[.!?])\\s+/s)",
            "explanation": "Looks for the earliest sentence end followed by whitespace; the whitespace proves the sentence is really finished."
          },
          {
            "code": "yield match[1];\nbuffer = buffer.slice(match[0].length);",
            "explanation": "Emit the sentence to TTS now and keep only the unfinished remainder."
          },
          {
            "code": "if (buffer.trim()) yield buffer.trim();",
            "explanation": "When the stream ends, flush the last sentence, which has no trailing whitespace to trigger the match."
          }
        ]
      },
      {
        "title": "Failure case: abbreviations, decimals and barge-in (runnable; save as .mjs)",
        "code": "const ABBREVIATIONS = new Set([\"dr\", \"mr\", \"mrs\", \"ms\", \"no\", \"st\"]);\nfunction takeSentence(buffer) {\n  const boundary = /([.!?])\\s+/g;\n  let match;\n  while ((match = boundary.exec(buffer))) {\n    const lastWord = buffer.slice(0, match.index).split(/\\s+/).pop().toLowerCase();\n    if (match[1] === \".\" && ABBREVIATIONS.has(lastWord)) continue;\n    return [buffer.slice(0, match.index + 1), buffer.slice(match.index + match[0].length)];\n  }\n  return null;\n}\nasync function* speakable(tokens, signal) {\n  let buffer = \"\";\n  for await (const token of tokens) {\n    if (signal.aborted) return;\n    buffer += token;\n    let taken;\n    while ((taken = takeSentence(buffer))) {\n      yield taken[0];\n      buffer = taken[1];\n    }\n  }\n  if (!signal.aborted && buffer.trim()) yield buffer.trim();\n}\nconst controller = new AbortController();\nfor await (const sentence of speakable(\"Dr. Lee will call at 3.5 hours. Please hold. Thanks for waiting.\".split(/(?<= )/), controller.signal)) {\n  console.log(\"TTS:\", sentence);\n  if (sentence.startsWith(\"Dr.\")) controller.abort();\n}\nconsole.log(\"aborted:\", controller.signal.aborted);",
        "explanation": "Dr. and 3.5 are not treated as sentence ends. After the first sentence is queued, the caller interrupts: the abort signal stops the generator, so Please hold and Thanks for waiting are never sent to TTS."
      }
    ],
    "howItWorks": "1. The caller finishes speaking; the transcript goes to the LLM with streaming enabled.\n2. Tokens arrive and are appended to a buffer; the splitter emits complete sentences.\n3. Each sentence is sent to TTS, which returns audio frames that are queued to the call. Sentence 2 is being generated while sentence 1 is playing.\n4. If speech from the caller is detected, one abort signal cancels the LLM request, empties the sentence queue and flushes TTS. The history keeps only the text already spoken.",
    "whyItExists": "Generation takes seconds, but a phone conversation tolerates well under a second of silence before the caller says hello again. Streaming overlaps generation, speech synthesis and playback so the perceived delay is only the time to the first sentence.",
    "whenToUse": "Any real-time voice or chat interface where a human waits for the reply. Use sentence-level chunking by default and tune the first chunk to be short so audio starts early.",
    "whenNotToUse": "Batch jobs, summaries or anything where the output is validated as a whole (strict JSON, a legal answer reviewed before speaking). There, wait for the full response; if guardrails must check text before it is spoken, stream into the checker and accept the added delay.",
    "commonMistakes": [
      "Splitting on every period, so abbreviations, decimals and URLs break the sentence mid-way.",
      "Waiting for the full response, then streaming only the audio, which saves nothing on the biggest delay.",
      "Not cancelling the LLM request on barge-in, so you keep generating and paying for speech nobody hears.",
      "Writing the full planned reply to history when the caller only heard half of it.",
      "Speaking partial tool-call JSON instead of waiting for the complete call."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the timeline for one reply of 40 tokens under (a) wait-for-everything and (b) sentence streaming. Mark time to first token, time to first audio and total time, and say which one the caller feels."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the splitter with a 120-character maximum buffer: if no boundary appears, emit up to the last comma or space."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a console voice-agent simulator. A fake LLM streams a scripted reply, a fake TTS takes 100 ms per sentence, and it prints when each sentence is queued and spoken. Report time to first audio."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: interrupt the agent at 5 different moments (mid-token, between sentences, during a tool call), stall the stream for 5 seconds, and send the text 1.5 and Mr. Smith. Check nothing is spoken after the abort."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page runbook for a latency complaint: how to measure first-token and first-audio times, likely culprits in order, and what you change first."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why stream LLM output in a voice agent instead of waiting for the full reply?",
        "answer": "Because silence is the user experience. Streaming lets TTS start on the first complete sentence while the rest is still generating, so perceived latency is time to first audio, not total generation time."
      },
      {
        "question": "Why chunk by sentence instead of sending each token to TTS?",
        "answer": "TTS needs enough context for natural prosody; a token or word at a time sounds choppy and can mispronounce. Sentences or clauses are the usual compromise, and the first chunk can be shorter."
      },
      {
        "question": "The caller interrupts mid-reply. What exactly must happen?",
        "answer": "Stop playback, abort the LLM request, discard queued sentences and flush TTS, all from one cancellation signal. Trim history to what was actually spoken."
      },
      {
        "question": "How do you handle tool calls inside a streamed response?",
        "answer": "Accumulate the partial arguments until the call is complete, never speak them, run the tool with a timeout, then feed the result back. If it will take more than a second or so, speak a short filler line so the call is not silent."
      },
      {
        "question": "Users report the agent sometimes pauses for several seconds. How do you investigate?",
        "answer": "Log per-turn timestamps: transcript final, first token, first sentence, first audio. That shows whether the delay is the model, the splitter (no boundary, so it buffered), TTS or the network."
      },
      {
        "question": "What are the trade-offs of the splitter against TTS that accepts streamed text?",
        "answer": "Streaming text into the TTS provider can lower latency, but boundary and cancellation behaviour varies by provider. Your own splitter is portable and testable, but you handle abbreviations and buffer limits yourself."
      }
    ],
    "relatedTopics": [
      "voice-agent-latency",
      "speech-interruption-handling",
      "text-to-speech",
      "streaming-audio",
      "conversational-turn-detection"
    ],
    "keywords": [
      "streaming",
      "tokens",
      "TTS",
      "time to first audio",
      "barge-in",
      "sentence chunking",
      "backpressure"
    ]
  },
  {
    "id": "telephony-integrations",
    "title": "Telephony integrations",
    "level": "beginner",
    "description": "Voice AI: connecting a voice agent to the phone network through providers and SIP, including inbound and outbound calls, webhooks, media streams and signature checks.",
    "explanation": "A voice agent reaches real phones through a **telephony provider**, a company that owns numbers and connects to the **PSTN** (the public switched telephone network). You rarely talk to the PSTN directly. The call is commonly signalled with **SIP** (Session Initiation Protocol: it sets up and ends calls) or the provider's HTTP API, and audio travels as **RTP** (small timed packets) or is bridged for you.\n\nThe common integration shape has two channels. A **control channel**: the provider sends your server an HTTP webhook (incoming call, call answered, call ended) and expects an instruction back. A **media channel**: the provider opens a WebSocket to you (or you to it) carrying the live audio in both directions. Telephone audio is narrowband: commonly 8 kHz, 8-bit G.711 (mu-law in North America, A-law elsewhere), in about 20 ms frames, which is 160 bytes per frame. That is poorer than the wideband audio many speech models favour, so expect lower accuracy and resample deliberately. Message formats vary by provider.\n\n**Inbound**: the caller dials, the provider calls your webhook, you answer with an instruction (connect media to this URL, transfer, hang up). **Outbound**: you call the provider's API to place a call and handle the same events, plus voicemail and no-answer; outbound calling is regulated (consent, do-not-call lists, calling hours; varies by country).\n\n**What actually goes wrong in production:**\n- **Duplicate or out-of-order webhooks.** Providers retry when you answer slowly or with an error, so \"call started\" arrives twice and you open two agents. Fix: answer fast, dedupe by event or call id, and make handlers idempotent.\n- **Forged webhooks.** Anyone who finds your URL can start calls or read call data. Fix: verify the provider's signature over the raw body with a constant-time comparison, and reject on mismatch.\n- **Media WebSocket drops or the call outlives the server.** A deploy kills sockets and callers hear silence. Fix: drain on deploy, reconnect where the provider supports it, and have a hang-up or transfer fallback with a timeout.",
    "analogy": "The provider is the post office and the phone network is the road system; your server is the person who reads each letter and writes the reply.",
    "examples": [
      {
        "title": "Answering an incoming-call webhook (runnable; save as .mjs)",
        "code": "import http from \"node:http\";\n\nconst server = http.createServer((req, res) => {\n  const params = new URL(req.url, \"http://localhost\").searchParams;\n  const callId = params.get(\"callId\");\n  res.setHeader(\"Content-Type\", \"application/json\");\n  if (!callId || !params.get(\"from\")) {\n    res.statusCode = 400;\n    return res.end(JSON.stringify({ error: \"callId and from are required\" }));\n  }\n  res.end(JSON.stringify({ action: \"stream\", url: \"wss://voice.example.com/media/\" + callId }));\n});\n\nfunction get(port, query) {\n  return new Promise((resolve, reject) => {\n    http.get({ port, path: \"/incoming?\" + query }, (res) => {\n      let text = \"\";\n      res.on(\"data\", (chunk) => (text += chunk));\n      res.on(\"end\", () => resolve(res.statusCode + \" \" + text));\n    }).on(\"error\", reject);\n  });\n}\n\nserver.listen(0, async () => {\n  const port = server.address().port;\n  console.log(await get(port, \"callId=CA1&from=%2B15550001111\"));\n  console.log(await get(port, \"from=%2B15550001111\"));\n  server.close();\n});",
        "explanation": "A tiny server stands in for your webhook endpoint and a local request stands in for the provider (a real provider sends a POST with its own field names). The response tells the provider where to stream media. The second request lacks a call id and gets a 400.",
        "walkthrough": [
          {
            "code": "new URL(req.url, \"http://localhost\").searchParams",
            "explanation": "Parse the incoming request. Real providers send form or JSON bodies; query parameters keep this short."
          },
          {
            "code": "if (!callId || !params.get(\"from\")) { res.statusCode = 400; ... }",
            "explanation": "Validate at the edge: a request without the fields you need is refused before any call logic runs."
          },
          {
            "code": "{ action: \"stream\", url: \"wss://...\" + callId }",
            "explanation": "The instruction back to the provider: where to send the live audio. The call id in the URL lets the media socket find its call."
          },
          {
            "code": "await get(port, \"from=...\")",
            "explanation": "Calling it twice shows the happy path and the rejected path."
          }
        ]
      },
      {
        "title": "Failure case: forged and duplicate webhooks (runnable; save as .mjs)",
        "code": "import { createHmac, timingSafeEqual } from \"node:crypto\";\n\nconst SECRET = \"shared-secret\";\nconst sign = (body) => createHmac(\"sha256\", SECRET).update(body).digest(\"hex\");\nconst seenEvents = new Set();\n\nfunction handleWebhook(rawBody, signature) {\n  const expected = Buffer.from(sign(rawBody));\n  const given = Buffer.from(signature || \"\");\n  if (given.length !== expected.length || !timingSafeEqual(given, expected)) {\n    return { status: 401, body: \"bad signature\" };\n  }\n  const event = JSON.parse(rawBody);\n  if (seenEvents.has(event.eventId)) return { status: 200, body: \"duplicate ignored\" };\n  seenEvents.add(event.eventId);\n  return { status: 200, body: \"started call \" + event.callId };\n}\n\nconst raw = JSON.stringify({ eventId: \"evt-1\", callId: \"CA1\" });\nconsole.log(handleWebhook(raw, sign(raw)));\nconsole.log(handleWebhook(raw, sign(raw)));\nconsole.log(handleWebhook(raw, \"deadbeef\"));\nconsole.log(handleWebhook(raw.replace(\"CA1\", \"CA2\"), sign(raw)));\nconsole.log(handleWebhook(raw, undefined));",
        "explanation": "The handler verifies an HMAC of the raw body, ignores a seen event id, and rejects tampered or unsigned requests. Real providers define their own signing scheme; follow theirs."
      }
    ],
    "howItWorks": "1. Inbound call: the caller dials, the provider POSTs an incoming-call webhook to your URL.\n2. Your server verifies the signature, creates the call record, and replies with an instruction such as connect media to a WebSocket.\n3. The provider opens the media WebSocket and sends frames (commonly base64 mu-law, 20 ms each). Your pipeline decodes, resamples, runs speech recognition, the LLM and TTS, and sends audio frames back.\n4. Status webhooks (answered, completed, failed) update your call state; the call ends on hang-up from either side or your own instruction.",
    "whyItExists": "Own carrier connections need numbers, compliance and real-time media infrastructure. Providers sell that as an API, so you build the conversation, at a per-minute cost and with some lock-in.",
    "whenToUse": "Use a provider with webhooks plus a media stream for phone-based agents: support lines, appointment booking, outbound reminders. Choose SIP trunking when the customer already has a PBX or contact center the agent must join.",
    "whenNotToUse": "If callers are already in a browser or mobile app, use WebRTC and skip the phone network, which gives better audio and lower cost. Do not hand-build SIP and RTP handling without a strong reason.",
    "commonMistakes": [
      "Doing slow work before answering the webhook, so the provider times out and retries.",
      "Skipping signature verification because the URL is hard to guess.",
      "Treating webhooks as exactly-once and ordered; they are at-least-once and can arrive late.",
      "Feeding raw 8 kHz mu-law audio to a model that expects linear PCM at another rate.",
      "Ignoring outbound edge cases: voicemail, no answer, busy, and calling-hour rules."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the path of an inbound call from the caller's phone to your agent's reply, labelling PSTN, provider, webhook, media WebSocket and which parts you build."
      },
      {
        "difficulty": "Medium",
        "prompt": "Compute and print the frame size for 8 kHz, 8-bit audio at 20 ms, and the bytes per second. Then decode one mu-law byte to a 16-bit sample."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a mock provider script that POSTs signed incoming-call webhooks, retries twice on a slow response, and a webhook server that verifies, dedupes and answers fast. "
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: send the same event 5 times at once, a tampered body, an out-of-order status, and kill the media socket mid-call. Show exactly one agent starts and the dropped call ends cleanly."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page integration README: numbers, webhook URLs and signature check, retry behaviour, secret rotation, timeouts, the safe-deploy procedure and provider contacts."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between PSTN and SIP?",
        "answer": "PSTN is the traditional phone network that carries ordinary phone calls. SIP is a signalling protocol that sets up and ends calls over IP networks; providers commonly bridge between the two, so your server usually sees SIP or API events rather than raw PSTN."
      },
      {
        "question": "Why is phone audio worse for speech recognition, and what do you do about it?",
        "answer": "It is commonly 8 kHz G.711, which drops the higher frequencies that help distinguish sounds, plus network compression. Decode and resample carefully, prefer models or settings tuned for telephony, test on real recorded calls, and expect a higher error rate than on a microphone."
      },
      {
        "question": "A provider retries the incoming-call webhook and two agents start for one call. How do you prevent it?",
        "answer": "Respond within the provider's timeout, and make the handler idempotent: key on the call or event id, record it atomically (for example a unique constraint) before starting work, and return success for repeats."
      },
      {
        "question": "How do you secure webhook endpoints?",
        "answer": "Verify the provider's signature on the raw body before parsing, using a constant-time comparison, use HTTPS and rotate secrets."
      },
      {
        "question": "Your media WebSocket server must be redeployed with live calls. What is your approach?",
        "answer": "Stop sending new calls to the old instance, let active calls finish up to a limit, then drain; end or transfer survivors gracefully."
      },
      {
        "question": "When would you pick WebRTC over a phone number?",
        "answer": "When users are already on a web or mobile app. WebRTC gives wideband audio, lower latency and no per-minute carrier cost, but cannot reach people who only have a phone."
      }
    ],
    "relatedTopics": [
      "audio-formats-and-codecs",
      "websocket-audio-streaming",
      "webrtc-fundamentals",
      "call-state-management",
      "call-failure-recovery"
    ],
    "keywords": [
      "telephony",
      "SIP",
      "PSTN",
      "webhook",
      "G.711",
      "mu-law",
      "media stream",
      "idempotency"
    ]
  },
  {
    "id": "call-state-management",
    "title": "Call state management",
    "level": "beginner",
    "description": "Voice AI: tracking where each call is, from ringing to hang-up, with explicit transitions, per-call data keyed by call id, and guaranteed cleanup.",
    "explanation": "A voice agent serves many calls at once, and each one is a small long-lived process: ringing, connected, listening, speaking, transferring, ended. **Call state** is everything your server must remember about one call: its current phase, conversation history, caller details, timers and open resources (sockets, TTS streams, recordings). It is keyed by a **call id** so events from one call never touch another.\n\nThe mental model is a **finite state machine**: a fixed set of states and a table of allowed transitions. Events (provider webhooks, speech detected, timer fired, tool finished) ask for a transition; the machine accepts or rejects it. That table is what stops impossible behaviour, like speaking after hang-up or transferring a call that is not connected. Write it as data so it can be tested.\n\nDetails that matter:\n- **Terminal states are final.** Once ended, nothing may resurrect the call, and all resources are released in one cleanup function.\n- **Ordering.** Events arrive late, twice, or out of order (webhooks are at-least-once). Use a per-call sequence number and ignore stale events.\n- **Where state lives.** In process memory it is fast but lost on restart and cannot follow a call to another server. Store durable pieces (call id, status, history summary) in Redis or a database.\n- **Timers.** Every waiting state needs a timeout (no answer, silence, transfer not picked up).\n\n**What actually goes wrong in production:**\n- **Leaked calls.** The caller drops, the hang-up webhook is lost, and the call stays in memory forever with a live socket and a billing meter. Fix: idle and maximum-duration timeouts, a periodic sweep, and reconcile with the provider's list of active calls.\n- **Race between events.** A hang-up and an agent reply arrive together and the agent tries to speak on a finished call. Fix: serialize events per call, check state before every side effect, and treat sends to ended calls as no-ops.\n- **State lost on restart.** A deploy empties memory and mid-call context vanishes. Fix: persist the minimum needed to recover (id, phase, last turns) and decide in advance whether you resume or end gracefully.",
    "analogy": "It is the status board in a call center showing which line is ringing, talking or finished, with a rule that you cannot connect a line that is already hung up.",
    "examples": [
      {
        "title": "A small state machine with cleanup (runnable; save as .mjs)",
        "code": "const transitions = {\n  ringing: [\"connected\", \"ended\"],\n  connected: [\"transferring\", \"ended\"],\n  transferring: [\"connected\", \"ended\"],\n  ended: [],\n};\nconst calls = new Map();\n\nfunction startCall(callId) {\n  calls.set(callId, { state: \"ringing\", history: [] });\n}\n\nfunction moveTo(callId, next) {\n  const call = calls.get(callId);\n  if (!call) return false;\n  if (!transitions[call.state].includes(next)) {\n    console.log(callId + \": blocked \" + call.state + \" -> \" + next);\n    return false;\n  }\n  call.state = next;\n  if (next === \"ended\") calls.delete(callId);\n  return true;\n}\n\nstartCall(\"CA1\");\nmoveTo(\"CA1\", \"connected\");\nmoveTo(\"CA1\", \"ringing\");\nmoveTo(\"CA1\", \"ended\");\nconsole.log(\"moved after hangup:\", moveTo(\"CA1\", \"connected\"));\nconsole.log(\"calls still stored:\", calls.size);",
        "explanation": "Transitions are a plain table. An illegal move is blocked and logged, and ending the call removes its record, so a late event for it has nothing to act on.",
        "walkthrough": [
          {
            "code": "const transitions = { ringing: [\"connected\", \"ended\"], ... }",
            "explanation": "The whole behaviour as data: from each state, the list of states you may move to."
          },
          {
            "code": "calls.set(callId, { state: \"ringing\", history: [] });",
            "explanation": "Per-call data lives under its call id, so calls never share state."
          },
          {
            "code": "if (!transitions[call.state].includes(next)) { ... return false; }",
            "explanation": "Reject illegal transitions instead of applying them; connected back to ringing makes no sense."
          },
          {
            "code": "if (next === \"ended\") calls.delete(callId);",
            "explanation": "Cleanup is tied to the terminal state, so finishing a call always releases its data."
          },
          {
            "code": "moveTo(\"CA1\", \"connected\") // after end",
            "explanation": "A late event for a finished call returns false because the record is gone."
          }
        ]
      },
      {
        "title": "Failure case: late events and leaked calls (runnable; save as .mjs)",
        "code": "let clock = 0;\nconst calls = new Map();\nfunction open(callId) {\n  calls.set(callId, { state: \"connected\", lastSeq: 0, lastActivity: clock });\n}\nfunction onEvent(callId, event) {\n  const call = calls.get(callId);\n  if (!call) return \"ignored: unknown or finished call\";\n  if (event.seq <= call.lastSeq) return \"ignored: duplicate or late event \" + event.seq;\n  call.lastSeq = event.seq;\n  call.lastActivity = clock;\n  if (event.type === \"hangup\") {\n    calls.delete(callId);\n    return \"ended\";\n  }\n  return \"handled \" + event.type;\n}\nfunction sweepIdle() {\n  for (const [callId, call] of calls) {\n    if (clock - call.lastActivity > 30000) calls.delete(callId);\n  }\n}\nopen(\"CA1\"), open(\"CA2\");\nconsole.log(onEvent(\"CA1\", { seq: 1, type: \"speech\" }));\nconsole.log(onEvent(\"CA1\", { seq: 1, type: \"speech\" }));\nconsole.log(onEvent(\"CA1\", { seq: 2, type: \"hangup\" }));\nconsole.log(onEvent(\"CA1\", { seq: 3, type: \"speech\" }));\nclock = 45000;\nsweepIdle();\nconsole.log(\"leaked calls after sweep:\", calls.size);",
        "explanation": "Each event carries a sequence number; duplicates, late events and events for finished calls are ignored. A sweep removes calls that went silent, using a fake clock. In production it also closes sockets and ends the call at the provider."
      }
    ],
    "howItWorks": "1. An incoming-call event creates a record in state ringing, keyed by call id.\n2. Every later event (answered, speech, tool result, timeout, hang-up) is routed by call id to that record and handled one at a time.\n3. The handler checks that the transition is legal and that the sequence number is new, then updates state and performs side effects.\n4. Entering ended runs cleanup: close sockets, stop TTS, finalize the recording and the transcript, write the final record, delete live memory.\n5. A background sweep and a provider reconciliation catch calls that never received a clean end.",
    "whyItExists": "Without explicit state, behaviour scatters across callbacks and flags, and bugs show up as one caller hearing another's data or an agent talking to a dead line. A state machine keeps allowed behaviour small enough to test.",
    "whenToUse": "Any system with many concurrent long-lived sessions that react to events: calls, chats, payments flows. Use an explicit machine once there are more than two or three states or any timers and retries.",
    "whenNotToUse": "For a single short interaction with one step, a boolean or a local variable is enough. A full workflow engine or a state-machine library is overkill until you need persistence across restarts or very complex flows; a transitions table is usually enough.",
    "commonMistakes": [
      "Keeping per-call data in a module-level variable instead of a map keyed by call id, so concurrent calls overwrite each other.",
      "No idle or maximum-duration timeout, so abandoned calls leak memory and carrier minutes.",
      "Cleaning up only on the happy path; error and disconnect paths need the same cleanup.",
      "Not handling events after the call ended, which send audio to a closed socket.",
      "No plan for restarts: all state in memory is gone after a deploy."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the state diagram for an inbound support call that can be answered, transferred to a human, put on hold and ended. Mark terminal states."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a transferring state with a 20-second timeout to the example: if the human does not pick up, move back to connected and record a transfer_failed entry in history. Use a fake clock to test it."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a multi-call simulator that runs 100 scripted calls with random delays, duplicate and late events, and prints how many ended cleanly, how many were swept as idle and the peak number of live calls."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: hang-up before answered, the same event 3 times, interleaved events for two calls, and a crash between cleanup steps. Show no leaks."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page design record: memory vs persisted state, restart handling, timeouts per state, reconciliation with the provider."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why model a call as a state machine?",
        "answer": "It turns scattered flags into a small table of states and allowed transitions, so illegal sequences are rejected in one place and behaviour is easy to test and draw."
      },
      {
        "question": "Webhook events arrive twice and out of order. How do you keep state correct?",
        "answer": "Give each event an id or sequence number and ignore ones already applied or older than the last seen, process events for a call one at a time, and make transitions idempotent. Check current state before any side effect."
      },
      {
        "question": "Where should call state live: memory, Redis or a database?",
        "answer": "Hot data (media buffers, streams) stays on the instance that owns the socket. Durable facts (call id, status, history summary, consent decision) go to a shared store so a restart or another server can recover or at least report correctly."
      },
      {
        "question": "Active-call count keeps climbing and never drops. What do you do?",
        "answer": "Suspect leaks from missed end events. Compare with the provider's active-call list, add idle and maximum-duration timeouts and a sweep, and make cleanup run on every exit path."
      },
      {
        "question": "What would you do if a deploy must not drop calls?",
        "answer": "Drain: stop routing new calls to the old instance, let existing calls finish up to a limit, and persist enough state to end or hand off survivors gracefully."
      },
      {
        "question": "When is a state-machine library worth adding?",
        "answer": "When you need persistence, hierarchical states, visualization or many flows shared across teams. For a handful of states, a transitions table you can unit test is simpler and is easier for the customer's team to own."
      }
    ],
    "relatedTopics": [
      "telephony-integrations",
      "call-failure-recovery",
      "human-escalation",
      "websocket-audio-streaming",
      "voice-observability"
    ],
    "keywords": [
      "state machine",
      "call id",
      "transitions",
      "idempotency",
      "timeouts",
      "cleanup",
      "concurrency"
    ]
  },
  {
    "id": "call-recording-and-consent",
    "title": "Call recording and consent",
    "level": "beginner",
    "description": "Voice AI: recording calls responsibly, telling callers, proving consent, and handling stored audio and transcripts with retention, redaction and access limits.",
    "explanation": "**Recording** captures call audio; a **transcript** is its text. Both can contain names, addresses, health details, payment card numbers and anything else a caller says, so they are some of the most sensitive data a voice agent creates. **Consent** means the caller was clearly told and agreed (or at least was told and continued, where the law allows). Rules vary a lot by country, US state and industry: some jurisdictions need only one party's agreement, others need **all parties** . This is not legal advice; the customer's legal team decides the policy and you implement it.\n\nThe mental model is a gate in front of recording. At the start of the call the agent plays a **notice** (this call may be recorded, here is why, here is how to opt out). Recording starts only when the policy for that call is satisfied, and the decision is written to an **audit record**: who, when, which notice version, what the caller said. When unsure, use the strictest rule that could apply.\n\nDetails a senior must know:\n- **Decline path.** If the caller says no, continue without recording or offer a human. Never record anyway. Treat unclear answers as no.\n- **Payment card data and special categories** need extra care: pause recording or redact during card entry; PCI DSS rules limit storing card data. Check the customer's compliance requirements.\n- **Lifecycle:** encrypt at rest and in transit, restrict access by role, log who listened, delete on a retention schedule and on a deletion request, and list the vendors that receive audio.\n\n**What actually goes wrong in production:**\n- **Recording starts before consent.** The recorder is attached when the call connects, and the first seconds are stored. Fix: start recording in code only after the consent state is true, with a test that the first frames are not stored when consent is absent.\n- **Sensitive data in transcripts.** A caller reads out a card number and it sits in analytics. Fix: redact known patterns before storage, pause recording for payment steps, and treat redaction as defence in depth, not a guarantee.\n- **Never deleted.** Recordings pile up past the promised retention. Fix: a scheduled purge job with metrics, and a tested deletion path that also removes transcripts, derived data and backups on their own schedule.",
    "analogy": "It is the this call may be recorded message, but with a receipt proving it was played and what the caller answered.",
    "examples": [
      {
        "title": "Recording only after consent, with an audit trail (runnable; save as .mjs)",
        "code": "function startRecording(call) {\n  if (call.consent !== true) return false;\n  call.recording = true;\n  call.audit.push({ event: \"recording_started\", at: call.clock() });\n  return true;\n}\n\nfunction recordConsent(call, answer) {\n  call.consent = answer;\n  call.audit.push({ event: \"consent_\" + (answer ? \"given\" : \"declined\"), noticeVersion: call.noticeVersion, at: call.clock() });\n}\n\nlet t = 0;\nconst make = () => ({ consent: null, recording: false, audit: [], noticeVersion: \"v3\", clock: () => ++t });\n\nconst early = make();\nconsole.log(\"before answer:\", startRecording(early), early.recording);\n\nconst agreed = make();\nrecordConsent(agreed, true);\nconsole.log(\"after yes:\", startRecording(agreed), agreed.recording);\n\nconst declined = make();\nrecordConsent(declined, false);\nconsole.log(\"after no:\", startRecording(declined), declined.recording);\nconsole.log(agreed.audit);",
        "explanation": "Only the call that agreed records; the audit trail keeps the notice version, which you would show in a dispute.",
        "walkthrough": [
          {
            "code": "if (call.consent !== true) return false;",
            "explanation": "Strict comparison: null (not asked yet) and false (declined) both block recording."
          },
          {
            "code": "call.recording = true;",
            "explanation": "The only place recording is switched on, so there is one gate to test and review."
          },
          {
            "code": "call.audit.push({ event: \"recording_started\", at: call.clock() });",
            "explanation": "Every decision leaves a record with a time, so you can prove what happened."
          },
          {
            "code": "noticeVersion: call.noticeVersion",
            "explanation": "Stores which wording was played, since notices change over time."
          },
          {
            "code": "startRecording(early)",
            "explanation": "Calling it before the caller answers returns false, which is the bug this gate prevents."
          }
        ]
      },
      {
        "title": "Failure case: unclear answers, redaction and retention (runnable; save as .mjs)",
        "code": "function parseConsent(utterance) {\n  const text = utterance.toLowerCase();\n  const no = /\\b(no|don't|do not|nope|decline)\\b/.test(text);\n  const yes = /\\b(yes|yeah|okay|ok|sure|fine)\\b/.test(text);\n  if (yes === no) return \"unclear\";\n  return yes ? \"yes\" : \"no\";\n}\n\nfunction decideRecording(replies) {\n  for (const reply of replies.slice(0, 2)) {\n    const result = parseConsent(reply);\n    if (result !== \"unclear\") return result === \"yes\";\n  }\n  return false;\n}\n\nfunction redact(transcript) {\n  return transcript.replace(/\\b\\d(?:[ -]?\\d){12,15}\\b/g, \"[card]\");\n}\n\nfunction purgeExpired(recordings, nowDay, retentionDays) {\n  return recordings.filter((r) => nowDay - r.day <= retentionDays);\n}\n\nconsole.log(decideRecording([\"yes that's fine\"]));\nconsole.log(decideRecording([\"no thanks\"]));\nconsole.log(decideRecording([\"hmm\", \"I guess\"]));\nconsole.log(decideRecording([\"yes and no\"]));\nconsole.log(redact(\"my card is 4111 1111 1111 1111 thanks\"));\nconsole.log(purgeExpired([{ id: \"a\", day: 1 }, { id: \"b\", day: 80 }], 100, 30));",
        "explanation": "Unclear answers never count as consent; after two attempts the default is no. A redactor masks card-like numbers and a purge keeps only recordings inside retention. Real redaction needs more than one regex."
      }
    ],
    "howItWorks": "1. The call connects; the agent plays the notice and asks for consent, with the wording policy chosen for the caller's region.\n2. The answer is classified as yes, no or unclear; unclear is asked again once, then treated as no.\n3. The decision and notice version go to the audit record. Only then is the recorder started.\n4. During the call, sensitive moments (such as card entry) pause recording or are redacted. At the end the audio and transcript are stored encrypted with metadata and a deletion date.\n5. A scheduled job purges expired recordings and handles deletion requests, and access to stored audio is logged.",
    "whyItExists": "Wiretapping, privacy and payment rules make unconsented or over-retained recordings a legal risk. Consent handling makes recording a deliberate, provable decision instead of a side effect.",
    "whenToUse": "Record when there is a defined purpose: quality review, disputes, regulated record-keeping. Record the minimum, for the shortest time, under the policy the customer's legal team approved.",
    "whenNotToUse": "Do not record just in case. If you only need analytics, store a redacted transcript or metrics instead of audio; if the policy is unclear for a region, do not record there until it is settled.",
    "commonMistakes": [
      "Starting the recorder when the call connects instead of after the consent decision.",
      "Treating silence or an unclear answer as agreement in an all-party-consent setting.",
      "Storing recordings with no retention limit, or deleting audio but leaving transcript copies.",
      "Letting any engineer open recordings with no access log.",
      "Forgetting that audio sent to speech or LLM vendors is also disclosed personal data."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Classify these calls by what you need before recording: all-party-consent state, one-party state, an EU caller, a call with payment details. List the questions for legal."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the gate to take a policy per region (requireExplicit, askTwice) and write a table-driven test over regions and answer types."
      },
      {
        "difficulty": "Medium",
        "prompt": "Project: build a mock appointment-booking call flow that plays a notice, asks for consent, records or not, and writes a redacted transcript and an audit record to JSON."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: answer yes and no together, stay silent, hang up during the notice, and read out a card number. Prove nothing is stored without consent and the card number never reaches storage."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page data-handling record: what is recorded and why, notice wording, consent states, storage and access, retention and deletion, vendors, incident steps."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What is the difference between one-party and all-party consent?",
        "answer": "In one-party consent, one participant in the call (such as the recorder) agreeing is enough; in all-party consent, everyone on the call must agree. Which applies depends on location and sometimes industry, so with unclear or cross-border calls the safe design uses the stricter rule. Legal makes the final call."
      },
      {
        "question": "The caller declines recording. What should the agent do?",
        "answer": "Continue without storing audio or transcripts if the business allows it, or offer a human. Log the decision; the code must make recording impossible on that path."
      },
      {
        "question": "How do you prove consent in a dispute?",
        "answer": "Keep an audit record with timestamp, call id, notice version, the caller's answer and the decision, stored apart from the audio and kept as long as the recordings. It shows the notice was played and what was agreed."
      },
      {
        "question": "A caller reads a credit card number aloud. What is your design?",
        "answer": "Avoid recording or storing that segment: pause recording or route to a payment flow, and redact in transcripts as a second layer. Card data storage is limited by PCI DSS, so confirm the customer's scope. Test with fake numbers."
      },
      {
        "question": "How would you implement a user's deletion request?",
        "answer": "Find everything by a stable identifier (audio, transcripts, analytics, vendor copies, backups on their schedule), delete in each, log it, and test end to end, since partial deletion is the usual failure."
      },
      {
        "question": "A customer wants to keep all recordings forever for training. What do you say?",
        "answer": "Ask for the purpose and what callers were told, since retention beyond it can breach the notice and the law. Offer shorter retention, redacted transcripts or opt-in consent, and put the decision in writing."
      }
    ],
    "relatedTopics": [
      "telephony-integrations",
      "call-state-management",
      "human-escalation",
      "voice-observability"
    ],
    "keywords": [
      "consent",
      "recording",
      "retention",
      "PII redaction",
      "audit trail",
      "PCI DSS",
      "all-party consent"
    ]
  },
  {
    "id": "voice-agent-testing",
    "title": "Voice-agent testing",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Testing voice agents with scripted calls, recorded audio and checks on transcripts, actions and timing.",
    "explanation": "A voice agent is a pipeline: speech-to-text (**STT**), a language model plus tools, then text-to-speech (**TTS**), all over a phone or WebRTC link. Conversations never repeat exactly, so manual testing (\"I called it and it worked\") proves almost nothing. You need **repeatable tests at several layers**, each catching a different kind of bug.\n\n- **Text layer**: feed fixed caller transcripts into the agent logic and assert on the reply, the tool calls and their arguments. Fast and deterministic.\n- **Audio layer**: run recorded or synthetic audio through STT and measure **word error rate (WER)**: (substitutions + deletions + insertions) / words in the reference.\n- **Call layer**: place real scripted calls through your telephony provider and check the outcome, the recording, and timing such as time to first audio.\n- **Simulated-caller layer**: another LLM plays a caller with a persona and goal (\"angry, wants a refund, interrupts\"). Broad but non-deterministic: grade outcomes.\n\nAssert on **behavior, not exact wording**. A model may say \"Sure, cancelling that\" or \"Okay, I will cancel it\". Check that `cancel_booking` was called once with the right id, that the agent never promised something it cannot do, and that latency stayed in budget.\n\nBuild the **fixture set from real failures**. Every bad call you hear in production becomes a test case (anonymised). Tag cases by condition (clean, noisy, accented, interruption) and keep a separate WER limit per bucket.\n\n**What actually goes wrong in production**:\n- **Passing tests, bad calls**: tests used clean synthetic TTS audio, real callers are on speakerphones in cars. Fix: add real noisy recordings and telephony-quality audio (commonly 8 kHz narrowband) to the fixture set.\n- **Flaky simulated-caller tests**: pass rate swings between runs. Fix: repeat each scenario, gate on a pass rate, and pin model versions where possible.\n- **Silent regression after a provider or prompt change**: nobody reruns old cases. Fix: run the full suite in CI on every prompt, model or STT/TTS config change and diff the results against the last good run.",
    "analogy": "It is a driving test with fixed routes, including night and rain: the same exam every time, so you can tell whether the driver improved or got worse.",
    "examples": [
      {
        "title": "Text-level scenario tests with outcome assertions (runnable, fake agent)",
        "code": "const assert = require(\"node:assert\");\n\nfunction agent(utterance) {\n  const text = utterance.toLowerCase();\n  if (text.includes(\"cancel\")) return { reply: \"Sure, cancelling your booking.\", toolCalls: [{ name: \"cancel_booking\" }], ms: 900 };\n  if (text.includes(\"human\")) return { reply: \"Connecting you to a person.\", toolCalls: [{ name: \"transfer\" }], ms: 700 };\n  return { reply: \"Sorry, could you repeat that?\", toolCalls: [], ms: 600 };\n}\n\nconst scenarios = [\n  { name: \"cancel\", said: \"I want to cancel my booking\", expectTool: \"cancel_booking\" },\n  { name: \"asks for human\", said: \"let me talk to a human\", expectTool: \"transfer\" },\n  { name: \"garbled\", said: \"uh the the booking thing\", expectTool: null },\n];\n\nlet failed = 0;\nfor (const s of scenarios) {\n  const result = agent(s.said);\n  const tools = result.toolCalls.map((call) => call.name);\n  try {\n    assert.deepStrictEqual(tools, s.expectTool ? [s.expectTool] : []);\n    assert.ok(result.ms <= 1000, \"too slow: \" + result.ms + \"ms\");\n    console.log(\"PASS\", s.name);\n  } catch (error) {\n    failed++;\n    console.log(\"FAIL\", s.name, \"-\", error.message);\n  }\n}\nconsole.log(failed === 0 ? \"all scenarios passed\" : failed + \" failed\");",
        "explanation": "A stand-in agent returns a reply, tool calls and a response time. Each scenario asserts on the tool calls and the latency budget rather than the exact wording. ",
        "walkthrough": [
          {
            "code": "function agent(utterance) { ... }",
            "explanation": "Stand-in for the real agent logic. It returns the reply, the tools it asked for and how long it took."
          },
          {
            "code": "const tools = result.toolCalls.map((call) => call.name);",
            "explanation": "Reduce the result to the facts that matter, so wording changes cannot break the test."
          },
          {
            "code": "assert.deepStrictEqual(tools, s.expectTool ? [s.expectTool] : []);",
            "explanation": "Exact list of tool calls: no extra and no missing actions."
          },
          {
            "code": "assert.ok(result.ms <= 1000, \"too slow: \" + result.ms + \"ms\");",
            "explanation": "A latency budget is a test too. Voice that answers late feels broken even when it is correct."
          }
        ]
      },
      {
        "title": "Failure case: WER regression gate per audio condition (runnable, Python)",
        "language": "python",
        "code": "def edit_distance(a, b):\n    previous = list(range(len(b) + 1))\n    for i, word_a in enumerate(a, 1):\n        current = [i]\n        for j, word_b in enumerate(b, 1):\n            cost = 0 if word_a == word_b else 1\n            current.append(min(previous[j] + 1, current[j - 1] + 1, previous[j - 1] + cost))\n        previous = current\n    return previous[-1]\n\ndef word_error_rate(reference, hypothesis):\n    ref = reference.lower().split()\n    hyp = hypothesis.lower().split()\n    if not ref:\n        raise ValueError(\"reference transcript is empty\")\n    return edit_distance(ref, hyp) / len(ref)\n\ncases = [\n    (\"clean\", 0.10, \"my order number is four two seven\", \"my order number is four two seven\"),\n    (\"noisy\", 0.35, \"my order number is four two seven\", \"my border number is for two seven\"),\n    (\"very noisy\", 0.35, \"my order number is four two seven\", \"my number seven\"),\n]\nfor name, limit, reference, heard in cases:\n    wer = word_error_rate(reference, heard)\n    print(f\"{name:10} WER={wer:.2f} limit={limit:.2f}\", \"ok\" if wer <= limit else \"REGRESSION\")",
        "explanation": "Computes word error rate with word-level edit distance and compares it to a per-condition limit. The 'very noisy' case fails the gate, which is the point: the test surfaces the regression. "
      }
    ],
    "howItWorks": "A healthy suite is a **pyramid**: many fast text-level tests, fewer audio-level WER checks on fixture recordings, a handful of real scripted calls, and a periodic simulated-caller run. Run the cheap layers on every commit and the expensive ones nightly or before release.",
    "whyItExists": "Voice systems chain several probabilistic components, so a change to one prompt, STT setting or voice can quietly break another part of the call. Automated tests give you a regression net that human spot calls cannot.",
    "whenToUse": "Before launch, on every prompt, model, STT or TTS change, and after each production incident (turn the bad call into a fixture). ",
    "whenNotToUse": "Do not chase exact-transcript snapshot tests of model replies; they break on harmless rewording, so assert outcomes instead.",
    "commonMistakes": [
      "Testing only on clean synthetic TTS audio, so noise, accents and phone-line compression are never exercised.",
      "Asserting exact reply wording instead of tool calls, state changes and constraints, which makes tests brittle.",
      "Using one global WER threshold; clean and noisy audio need separate limits or the noisy bucket hides regressions.",
      "Letting test calls trigger real side effects such as payments, texts to real numbers or real bookings.",
      "Running simulated-caller tests once and trusting the result, instead of repeated runs with a pass-rate threshold."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain the four test layers (text, audio, call, simulated caller). For each, name one bug it catches that the others would miss."
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the scenario test with a 'caller interrupts mid-reply' scenario and a check that no tool call fires on an unclear utterance. Run it and show the output."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: build a 15-case fixture set for a restaurant-booking agent (clean, noisy, spelled-out digits, interruption, silence). Write a runner that prints pass rate per tag."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: make the fake agent slow on one scenario, hallucinate a tool call on another, and return an empty transcript on a third. Confirm the suite names each failure clearly and does not crash."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page test-plan README for a voice agent: layers, what runs when, fixture tagging, WER limits per bucket, how a production incident becomes a fixture, and who owns the suite."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why is testing a voice agent harder than testing a chatbot?",
        "answer": "There are more components that can fail (audio, STT, model, TTS, telephony), the input is noisy audio rather than clean text, and timing is part of correctness. You test each layer separately and then end to end, because a bug in STT looks like a bug in the model from the outside."
      },
      {
        "question": "What is word error rate and what are its limits?",
        "answer": "WER is the word-level edit distance between the reference and the STT output divided by the number of reference words. It is a good regression signal, but it treats all words equally: mishearing 'four' as 'for' in an order number matters far more than dropping 'um'. Add task-level checks such as whether the extracted order number was right."
      },
      {
        "question": "How do you test an agent whose replies change on every run?",
        "answer": "Assert on outcomes and constraints, not wording: which tools were called with which arguments, forbidden promises absent, latency in budget. For LLM-driven scenarios run several repetitions and set a pass-rate threshold, and pin model versions where you can."
      },
      {
        "question": "A customer says calls failed last night but your tests were green. What do you do?",
        "answer": "First get the failing call ids and listen to them. Find the condition your suite did not cover (carrier, noise, a new phrase), reproduce it as a fixture, confirm the test fails, then fix it. "
      },
      {
        "question": "How do you stop test calls from causing real side effects?",
        "answer": "Point the agent's tools at a sandbox or fake backend in the test environment, use dedicated test numbers and test accounts, and make the test runner fail if a production credential is loaded. A test that can charge a card eventually will."
      },
      {
        "question": "What would you gate a release on?",
        "answer": "Text-suite pass, WER per bucket within limits compared to the last release, p95 time to first audio within budget on scripted calls, and a simulated-caller pass rate above a threshold."
      }
    ],
    "relatedTopics": [
      "voice-observability",
      "call-failure-recovery",
      "speech-to-text",
      "voice-agent-latency"
    ],
    "keywords": [
      "testing",
      "WER",
      "fixtures",
      "regression",
      "scripted calls",
      "simulated caller"
    ]
  },
  {
    "id": "human-escalation",
    "title": "Human escalation",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Handing a call from the agent to a person at the right moment, with context and a fallback when nobody is free.",
    "explanation": "**Escalation** (also called handoff or transfer) means moving the caller from the AI agent to a human. It is not a failure of the product; it is a designed exit. Callers forgive an agent that says \"let me get someone\" quickly, and they do not forgive being trapped in a loop.\n\nThree decisions make up escalation design:\n1. **When** to escalate (the triggers).\n2. **What** to hand over (the context packet).\n3. **How** to transfer, and what to do if no human is available.\n\nCommon **triggers**:\n- The caller explicitly asks for a person. Honor it immediately.\n- The agent fails repeatedly (not understood twice in a row, tool errors, low STT confidence).\n- Strong frustration or negative sentiment, or repeated interruptions.\n- Sensitive or high-risk topics: legal threats, fraud, safety, complaints about regulated matters, large money amounts.\n- Business rules: actions the agent is not allowed to take, such as exceptions above a refund limit.\n\nThe **handoff packet** should let the human start mid-conversation: caller identity (verified or not), the detected intent, what the agent already did and tried, the last utterances, and the reason for escalation. A **cold transfer** just connects the call; a **warm transfer** briefs the human first (screen pop or short summary). Warm is the goal; the mechanism (SIP transfer or conference leg) varies by provider.\n\n**What actually goes wrong in production**:\n- **Nobody picks up**: the queue is empty after hours or too long. Fix: check business hours and estimated wait before promising a transfer; offer a callback or voicemail and capture the number.\n- **The caller repeats everything**: the context never reached the agent desk. Fix: test that the packet reaches the human's tool.\n- **Over- or under-escalation**: sentiment scores trigger on harmless complaints, or a keyword like \"person\" fires on \"personal\". Fix: use word boundaries, log every decision with its reason, and tune thresholds from reviewed calls.",
    "analogy": "A shop assistant says \"let me get my manager\" and briefs the manager in a few words before walking you over, instead of leaving you at the counter to explain it all again.",
    "examples": [
      {
        "title": "Escalation decision plus context packet (runnable)",
        "code": "const SENSITIVE = [\"lawyer\", \"fraud\", \"chargeback\"];\n\nfunction shouldEscalate(turn, state) {\n  const text = turn.text.toLowerCase();\n  if (/\\b(human|agent|person|representative)\\b/.test(text)) return \"caller asked for a person\";\n  if (SENSITIVE.some((word) => text.includes(word))) return \"sensitive topic\";\n  if (state.failedTurns >= 2) return \"agent failed twice in a row\";\n  if (turn.sentiment <= -0.6) return \"caller is very frustrated\";\n  return null;\n}\n\nfunction buildHandoff(state, reason) {\n  return { reason, callerId: state.callerId, intent: state.intent, tried: state.tried, lastUtterance: state.last };\n}\n\nconst state = { callerId: \"c-102\", intent: \"refund\", tried: [], failedTurns: 0, last: \"\" };\nconst turns = [\n  { text: \"I need a refund\", sentiment: 0, understood: true },\n  { text: \"no, the other order\", sentiment: -0.2, understood: false },\n  { text: \"no, not that one either\", sentiment: -0.4, understood: false },\n];\nfor (const turn of turns) {\n  state.last = turn.text;\n  state.failedTurns = turn.understood ? 0 : state.failedTurns + 1;\n  if (!turn.understood) state.tried.push(\"asked which order\");\n  const reason = shouldEscalate(turn, state);\n  console.log(JSON.stringify(turn.text), \"->\", reason ?? \"continue\");\n  if (reason) {\n    console.log(buildHandoff(state, reason));\n    break;\n  }\n}",
        "explanation": "A pure function decides whether to escalate and returns the reason, so every decision is explainable and testable. Three turns run: the agent misunderstands twice and the second failure triggers a handoff packet.",
        "walkthrough": [
          {
            "code": "if (/\\b(human|agent|person|representative)\\b/.test(text)) return \"caller asked for a person\";",
            "explanation": "The explicit request is checked first and wins over everything. Word boundaries stop 'personal' from matching 'person'."
          },
          {
            "code": "if (state.failedTurns >= 2) return \"agent failed twice in a row\";",
            "explanation": "Repeated failure is a trigger. Two in a row is a common starting point, tuned from real calls."
          },
          {
            "code": "function buildHandoff(state, reason) { ... }",
            "explanation": "The packet carries reason, caller id, intent, what was tried and the last utterance so the human does not start cold."
          },
          {
            "code": "state.failedTurns = turn.understood ? 0 : state.failedTurns + 1;",
            "explanation": "A success resets the counter, so the rule means 'in a row', not 'ever'."
          }
        ]
      },
      {
        "title": "Failure case: no human available, so offer a callback (runnable, Python)",
        "language": "python",
        "code": "def route_call(minute, agents_free_at, business_hours=(540, 1020), max_wait=120):\n    if not business_hours[0] <= minute < business_hours[1]:\n        return \"offer_callback: outside business hours\"\n    soonest = min(agents_free_at) if agents_free_at else None\n    if soonest is None:\n        return \"offer_callback: no agents on shift\"\n    wait = max(0, soonest - minute)\n    if wait <= max_wait:\n        return f\"transfer after {wait}s wait, play hold message\"\n    return f\"offer_callback: estimated wait {wait}s exceeds {max_wait}s\"\n\nscenarios = [\n    (\"agent free now\", 600, [600]),\n    (\"short queue\", 600, [600 + 90]),\n    (\"long queue\", 600, [600 + 900, 600 + 1200]),\n    (\"nobody on shift\", 600, []),\n    (\"after hours\", 1100, [1100]),\n]\nfor name, minute, agents in scenarios:\n    print(f\"{name:16}\", route_call(minute, agents))",
        "explanation": "Before saying 'transferring you', check business hours, whether anyone is on shift and the estimated wait. When the transfer cannot work it returns a callback offer instead of leaving the caller on hold forever."
      }
    ],
    "howItWorks": "On each turn the agent evaluates trigger rules (explicit ask, failure count, sentiment, topic, policy). When one fires, it says a short bridging line, checks availability, builds the handoff packet, then asks the telephony layer to transfer or conference in a human. The call state moves to `transferring`, then `with_human`; if the transfer fails or the wait is too long it takes the fallback branch (callback, voicemail or ticket), logging the reason either way.",
    "whyItExists": "No agent handles every case, and some cases (anger, legal risk, money) must not be automated. A fast, informed handoff keeps customer trust and limits risk. Forcing callers through the bot raises abandonment; escalating everything gives up the savings.",
    "whenToUse": "Any voice agent that takes real customer calls, from day one. Define triggers before launch and review escalated calls weekly to adjust them.",
    "whenNotToUse": "Do not escalate on every uncertainty; first try one clarifying question or a reprompt, which resolves many misunderstandings cheaply. A pure outbound notification bot with no human desk should offer a callback number or SMS link instead of a live transfer.",
    "commonMistakes": [
      "Ignoring an explicit request for a human and trying to 'help' again, which is the fastest way to anger a caller.",
      "Matching escalation keywords as substrings, so 'personal' or 'agent' inside other words fires false escalations.",
      "Transferring without context, so the human asks the caller to repeat name, issue and what was already tried.",
      "Promising a transfer without checking hours, queue or wait, then leaving the caller in silence or endless hold music.",
      "Not logging the reason for each escalation, so you cannot tell which rules help and which annoy."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "List five escalation triggers and classify each as 'caller-driven', 'agent-failure-driven' or 'policy-driven'. Explain the difference between a warm and cold transfer."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add a refund-amount policy trigger (escalate above 100) and a repeated-interruption trigger to the decision function. Run it on six sample turns."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: for a clinic appointment agent, design the full escalation flow: triggers, handoff packet fields, bridging phrases, and a callback fallback after hours. Prototype the decision logic."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: a caller says 'my personal account', 'I am not angry', and 'agent' in a product name. Check for false positives and negatives, then fix the rules and add each case as a test."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page escalation runbook: triggers and thresholds, packet schema, transfer method per hours, fallback order, metrics (escalation rate, time to human, repeat-explanation rate) and who reviews them."
      }
    ],
    "interviewQuestions": [
      {
        "question": "When should a voice agent hand off to a human?",
        "answer": "When the caller asks, after repeated failures, on strong frustration, on sensitive or high-risk topics, and when policy forbids the agent from acting. The explicit request always wins immediately."
      },
      {
        "question": "What goes into a good handoff packet?",
        "answer": "Caller identity and whether it was verified, detected intent, what the agent already did or tried, key facts collected, the last few utterances and the escalation reason. Keep it short enough for the human to read in seconds, and test that it really appears in their tool."
      },
      {
        "question": "A caller asks for a human at 11pm and nobody is on shift. What happens?",
        "answer": "Say so honestly, then offer a callback or voicemail and capture a verified number and a time window, creating a ticket with the packet attached. Never fake a transfer or leave silence."
      },
      {
        "question": "How would you tune escalation thresholds?",
        "answer": "Log every decision with its reason, sample escalated and non-escalated calls, and measure false escalations (the agent could have solved it) and misses (caller abandoned angry). Adjust per rule rather than globally, and re-check after each prompt change."
      },
      {
        "question": "Escalation rate is 40%. Is that good or bad?",
        "answer": "It depends on the reasons. If most are explicit requests for simple tasks the agent should handle, improve the agent. If they are policy or sensitive topics, 40% may be correct."
      },
      {
        "question": "Warm or cold transfer?",
        "answer": "Warm when humans are online, because the briefing saves minutes per call and avoids caller frustration. Cold is simpler and acceptable for low-stakes routing or when no summary tooling exists yet. The cost of warm is integration work and a short extra wait."
      }
    ],
    "relatedTopics": [
      "call-state-management",
      "call-failure-recovery",
      "telephony-integrations",
      "voice-observability"
    ],
    "keywords": [
      "escalation",
      "handoff",
      "warm transfer",
      "callback",
      "fallback",
      "triggers"
    ]
  },
  {
    "id": "call-failure-recovery",
    "title": "Call failure recovery",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Handling dropped connections, provider errors and timeouts so the caller is never left in silence.",
    "explanation": "A live call has no loading spinner. If STT, the model, a tool or the network stalls, the caller hears **silence**, and after a few seconds they hang up or say \"hello?\" into the next turn. **Failure recovery** is the set of designed responses to each failure, so the call degrades gracefully instead of dying.\n\nFailures fall into groups, each with its own answer:\n- **Slow** (a provider takes too long): set a **timeout** on every external call, shorter than the caller's patience, and speak a filler such as \"One moment, please\" if the wait passes about a second or two.\n- **Transient errors** (HTTP 5xx, connection reset, rate limit): **retry** a small number of times with a short, jittered backoff; only retry operations that are safe to repeat (**idempotent**), or use an idempotency key.\n- **Persistent errors** (provider down): fall back to another provider, a simpler scripted reply, or a human.\n- **Call-level failures** (the audio connection drops): allow a short **reconnect window**; if it expires, end cleanly and follow up by SMS or callback.\n\nBudget time as a whole. A caller tolerates roughly a couple of seconds of response delay, so the total of timeout times retries must fit inside it, or you must cover it with filler. A **circuit breaker** (stop calling a provider that keeps failing, probe occasionally) stops every call paying its timeout.\n\n**What actually goes wrong in production**:\n- **Retry storm**: a provider degrades, every call retries at once and makes it worse. Fix: capped attempts, jitter, circuit breaker.\n- **Silent dead air**: the timeout exists but nothing is spoken meanwhile. Fix: speak filler on slow responses and a clear apology line on failure.\n- **Duplicate or stale actions after reconnect**: events arrive twice. Fix: make handlers idempotent and ignore events that do not fit the current state.",
    "analogy": "A pilot has a checklist for each engine problem rather than one big panic button: know the failure, take the matching action, keep talking to the passengers.",
    "examples": [
      {
        "title": "Timeout, retry, filler and fallback around a provider call (runnable)",
        "code": "const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));\n\nfunction withTimeout(promise, ms) {\n  return Promise.race([promise, sleep(ms).then(() => { throw new Error(\"timeout after \" + ms + \"ms\"); })]);\n}\n\nasync function callWithRecovery(primary, fallback, say) {\n  const slowTimer = setTimeout(() => say(\"One moment, please.\"), 100);\n  try {\n    for (let attempt = 1; attempt <= 2; attempt++) {\n      try {\n        return await withTimeout(primary(attempt), 300);\n      } catch (error) {\n        console.log(\"attempt\", attempt, \"failed:\", error.message);\n      }\n    }\n    return await fallback();\n  } finally {\n    clearTimeout(slowTimer);\n  }\n}\n\nconst primary = (attempt) => attempt === 1 ? sleep(1000).then(() => \"late answer\") : Promise.reject(new Error(\"503\"));\nconst fallback = async () => \"I am having trouble, let me transfer you.\";\n\ncallWithRecovery(primary, fallback, (line) => console.log(\"SAY:\", line)).then((reply) => console.log(\"FINAL:\", reply));",
        "explanation": "The primary provider is too slow on attempt 1 and returns a 503 on attempt 2. The caller hears 'One moment, please' once while waiting, then the fallback line. The slow-wait timer is always cleared in finally so it cannot fire after the call ends.",
        "walkthrough": [
          {
            "code": "function withTimeout(promise, ms) { ... Promise.race([...]) }",
            "explanation": "Races the real call against a timer that rejects, so no call can hang the conversation."
          },
          {
            "code": "const slowTimer = setTimeout(() => say(\"One moment, please.\"), 100);",
            "explanation": "If nothing has come back after a short delay, speak a filler so the caller is not in silence. Real values are commonly a second or so."
          },
          {
            "code": "for (let attempt = 1; attempt <= 2; attempt++) { ... }",
            "explanation": "A hard cap on attempts. Unbounded retry is how timeouts become outages."
          },
          {
            "code": "finally { clearTimeout(slowTimer); }",
            "explanation": "Cleanup runs on success or failure so filler never plays over the real answer."
          }
        ]
      },
      {
        "title": "Failure case: dropped connection with a reconnect window (runnable, Python)",
        "language": "python",
        "code": "RECONNECT_WINDOW = 10\n\ndef handle_events(events):\n    state, dropped_at = \"active\", None\n    for time, event in events:\n        if state == \"active\" and event == \"disconnect\":\n            state, dropped_at = \"reconnecting\", time\n        elif state == \"reconnecting\" and event == \"reconnect\":\n            state = \"active\"\n            print(f\"t={time}: resumed after {time - dropped_at}s, replay last prompt\")\n        elif state == \"reconnecting\" and time - dropped_at > RECONNECT_WINDOW:\n            state = \"failed\"\n            print(f\"t={time}: window expired, send SMS and queue callback\")\n        elif event == \"reconnect\":\n            print(f\"t={time}: ignored duplicate reconnect\")\n    return state\n\nprint(\"call A:\", handle_events([(0, \"tick\"), (5, \"disconnect\"), (9, \"reconnect\"), (12, \"reconnect\")]))\nprint(\"call B:\", handle_events([(0, \"tick\"), (5, \"disconnect\"), (20, \"tick\")]))",
        "explanation": "A tiny event-driven state machine on a simulated clock. Call A reconnects within 10 seconds and resumes; the duplicate reconnect event afterwards is ignored. Call B never reconnects, so the window expires and it moves to failed with an SMS and callback follow-up."
      }
    ],
    "howItWorks": "Wrap every external call in the same pattern: timeout, bounded retry with backoff and jitter for safe errors, then fallback. Track provider health with a **circuit breaker**: after N failures calls go straight to the fallback; after a cool-down one probe goes through. Persist call state (step, collected data, last prompt) outside the media process so a dropped call can resume or fail over to SMS or callback.",
    "whyItExists": "Real-time systems depend on several third parties and flaky mobile networks, so some failure on every busy day is certain. Designed recovery turns outages into slightly worse calls instead of hang-ups. The alternative, hoping providers stay up, leaves callers in silence and gives you no data on what broke.",
    "whenToUse": "On every external dependency in the call path: STT, LLM, TTS, tools, telephony. Use retries for transient and idempotent operations, circuit breakers when a provider can fail for minutes, and reconnect windows for flaky mobile links.",
    "whenNotToUse": "Do not retry non-idempotent actions (payments, bookings) without an idempotency key, and do not retry when the delay would exceed what the caller tolerates; fall back at once. Avoid a multi-provider fallback chain until one provider's failure rate justifies the added testing and cost.",
    "commonMistakes": [
      "No timeout on a provider call, so one stalled request freezes the whole call.",
      "Retrying without a cap or jitter, creating retry storms that take down the provider and your own capacity.",
      "Retrying a non-idempotent tool such as 'charge card' or 'book slot' and doing it twice.",
      "Leaving silence during recovery instead of a filler line, then a clear apology and next step when it fails.",
      "Never testing fallbacks, so the first time they run is during a real outage."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Draw the recovery path for a slow LLM response: timeout, filler line, retry, fallback. Mark where the caller hears something at each point."
      },
      {
        "difficulty": "Medium",
        "prompt": "Add exponential backoff with jitter to the retry loop and a total time budget of 2 seconds that skips remaining retries once spent."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: add a circuit breaker (open after 3 failures, probe after 30 seconds) around a fake STT provider and switch to a second fake provider while it is open."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: inject timeouts, 503s, duplicate reconnect events, and a provider that is slow but not failing. Confirm there is never silence over about 3 seconds and never a duplicated action."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page recovery runbook: failure types, timeout and retry values, fallback order, reconnect window, caller wording for each case, and how to disable a failing provider by flag."
      }
    ],
    "interviewQuestions": [
      {
        "question": "Why do voice agents need different failure handling from a web API?",
        "answer": "Because silence is itself the failure. A web client can show a spinner and wait, but a caller hangs up after a few seconds. Recovery must be fast and audible: short timeouts, filler speech and quick fallbacks, and the time budget covers all retries together."
      },
      {
        "question": "What is an idempotent operation and why does it matter for retries?",
        "answer": "An operation is idempotent if repeating it has the same effect as doing it once. Reads and 'set X to Y' are; 'charge card' is not. Retry only idempotent calls, or send an idempotency key so the backend de-duplicates, otherwise a retry after a lost response can act twice."
      },
      {
        "question": "What does a circuit breaker add beyond retries?",
        "answer": "Retries help one request; the breaker protects the whole system. After repeated failures it stops sending traffic to the failing provider and goes straight to the fallback, so calls do not each wait for timeouts and the provider gets room to recover. It then probes occasionally to close again."
      },
      {
        "question": "The audio connection drops mid-call. What do you do?",
        "answer": "Enter a reconnecting state with a short window, say nothing into a dead line, and resume if the caller returns by replaying the last prompt. If the window expires, record the state and follow up by SMS or callback. Make reconnect handling idempotent, since duplicate events are common."
      },
      {
        "question": "How would you test your fallbacks?",
        "answer": "Inject faults: a fake provider that times out, returns 5xx, or is slow, plus dropped connections in scripted calls. Assert on the caller-visible outcome and the logs. Run them in CI; untested fallbacks usually fail when needed."
      },
      {
        "question": "Your STT provider is down for 20 minutes. What should have been in place?",
        "answer": "A circuit breaker or health check that moves traffic to a second provider or a degraded flow such as DTMF keypad input or a human queue, a feature flag to switch manually, alerts on error rate, and a tested honest message to callers."
      }
    ],
    "relatedTopics": [
      "human-escalation",
      "call-state-management",
      "voice-observability",
      "voice-agent-testing"
    ],
    "keywords": [
      "timeouts",
      "retries",
      "fallback",
      "circuit breaker",
      "idempotency",
      "reconnect"
    ]
  },
  {
    "id": "voice-observability",
    "title": "Voice observability",
    "level": "beginner",
    "description": "Phase 14 (Voice AI): Logs, metrics and traces that show what happened on a call and surface problems before callers complain.",
    "explanation": "**Observability** means you can answer \"what happened on that call, and why?\" from the data you already collected, without reproducing it. For voice that is harder than for a web app: the evidence is spread across audio, transcripts, model calls, tool calls and telephony events, and the complaint is often just \"it felt slow\" or \"it didn't understand me\".\n\nThree kinds of data work together:\n- **Logs/events**: structured records per call and per turn (call id, turn id, event name, timestamp, state). Searchable by call id.\n- **Metrics**: aggregates over many calls: answer rate, completion rate, escalation rate, error rate per provider, and **latency percentiles**. Use p50 for the typical turn and p95 or p99 for the worst turns, because averages hide the bad calls callers remember.\n- **Traces**: one call as a timeline of spans (STT, LLM first token, tool, TTS first audio), so you see where a slow turn spent its time.\n\nThe key voice metric is **time to first audio** per turn: from the end of the caller's speech (STT final or end of turn) to the first audio byte played back. Break it into stages (STT finalisation, LLM first token, TTS first audio) so a regression points at a component. Also track dead air (gaps over a few seconds), interruption (barge-in) counts, repeated unknown intents, tool failure rate and call outcome (resolved, escalated, abandoned).\n\n**Privacy is part of the design.** Transcripts and audio contain names, card numbers and health details. Redact or mask sensitive values before they hit logs, set retention limits, restrict who can play recordings, and honor consent rules.\n\n**What actually goes wrong in production**:\n- **Averages look fine, callers are angry**: a few turns take 3 to 5 seconds. Fix: alert on p95 and on dead-air events, not only the mean.\n- **Cannot debug**: logs lack a call id or timestamps from different services use different clocks. Fix: one call id propagated everywhere and monotonic or synchronised timestamps.\n- **PII in logs**: card numbers sit in plain text in the log store. Fix: redact at the source before writing, and test the redactor.",
    "analogy": "It is the black box and instrument panel of a plane: live gauges tell you something is off, and the recorder lets you replay exactly what happened afterwards, without recording secrets you should not keep.",
    "examples": [
      {
        "title": "Per-turn latency from events, with mean, p50 and p95 (runnable, Python)",
        "language": "python",
        "code": "import math\n\nevents = [\n    (\"t1\", \"stt_final\", 0.0), (\"t1\", \"llm_first_token\", 0.35), (\"t1\", \"tts_first_audio\", 0.62),\n    (\"t2\", \"stt_final\", 5.0), (\"t2\", \"llm_first_token\", 5.30), (\"t2\", \"tts_first_audio\", 5.55),\n    (\"t3\", \"stt_final\", 9.0), (\"t3\", \"llm_first_token\", 10.40), (\"t3\", \"tts_first_audio\", 11.10),\n    (\"t4\", \"stt_final\", 14.0), (\"t4\", \"llm_first_token\", 14.28), (\"t4\", \"tts_first_audio\", 14.50),\n]\n\ndef percentile(values, p):\n    ordered = sorted(values)\n    return ordered[max(0, math.ceil(p / 100 * len(ordered)) - 1)]\n\nstarts, ends = {}, {}\nfor turn, name, at in events:\n    if name == \"stt_final\":\n        starts[turn] = at\n    elif name == \"tts_first_audio\":\n        ends[turn] = at\n\nlatencies = {turn: round(ends[turn] - starts[turn], 2) for turn in starts if turn in ends}\nprint(\"per turn:\", latencies)\nvalues = list(latencies.values())\nprint(\"mean =\", round(sum(values) / len(values), 2), \"p50 =\", percentile(values, 50), \"p95 =\", percentile(values, 95))",
        "explanation": "Events carry a turn id, a stage name and a timestamp. Time to first audio is stt_final to tts_first_audio per turn. One slow turn (2.1s) barely moves the mean but is exactly what p95 exposes. Percentile is nearest-rank on a tiny sample.",
        "walkthrough": [
          {
            "code": "events = [(\"t1\", \"stt_final\", 0.0), ...]",
            "explanation": "Each event is turn id, stage name, and timestamp in seconds. Real systems emit these as structured log lines or spans."
          },
          {
            "code": "if name == \"stt_final\": starts[turn] = at",
            "explanation": "The clock starts when the caller's words are final."
          },
          {
            "code": "elif name == \"tts_first_audio\": ends[turn] = at",
            "explanation": "It stops when the first audio is played, which is what the caller actually experiences."
          },
          {
            "code": "print(\"mean =\", ..., \"p95 =\", percentile(values, 95))",
            "explanation": "Mean 0.94s looks acceptable, p95 2.1s shows the turn that hurt. Report both."
          }
        ]
      },
      {
        "title": "Failure case: redact PII from logs and flag bad calls (runnable, Python)",
        "language": "python",
        "code": "import re\n\ndef redact(text):\n    text = re.sub(r\"\\b\\d{4}[ -]?\\d{4}[ -]?\\d{4}[ -]?\\d{4}\\b\", \"[CARD]\", text)\n    return re.sub(r\"\\b[\\w.+-]+@[\\w-]+\\.[\\w.]+\\b\", \"[EMAIL]\", text)\n\ndef flag_call(turns, dead_air_limit=4.0, repeat_limit=3):\n    flags, repeats = [], 0\n    for i, turn in enumerate(turns):\n        if turn[\"gap\"] > dead_air_limit:\n            flags.append(f\"turn {i}: dead air {turn['gap']}s\")\n        repeats = repeats + 1 if turn[\"intent\"] == \"unknown\" else 0\n        if repeats == repeat_limit:\n            flags.append(f\"turn {i}: {repeat_limit} unknown intents in a row\")\n    return flags\n\nturns = [\n    {\"gap\": 0.8, \"intent\": \"billing\", \"text\": \"my card is 4111 1111 1111 1111\"},\n    {\"gap\": 5.2, \"intent\": \"unknown\", \"text\": \"email me at sam@example.com\"},\n    {\"gap\": 1.1, \"intent\": \"unknown\", \"text\": \"hello?\"},\n    {\"gap\": 0.9, \"intent\": \"unknown\", \"text\": \"hello??\"},\n]\nfor turn in turns:\n    print(\"LOG:\", redact(turn[\"text\"]))\nprint(\"FLAGS:\", flag_call(turns))",
        "explanation": "Redaction masks card-like numbers and emails before logging, and a small rule set flags dead air and a run of unknown intents. The regexes are simple examples: real redaction needs broader patterns and tests."
      }
    ],
    "howItWorks": "Each call gets a **call id** at the start. Every component (telephony, STT, agent, tools, TTS) emits structured events carrying that id, a turn id and a timestamp. A collector stores events, derives metrics (latency histograms, outcome and error counters) and builds per-call traces. Alerts fire on symptoms (p95 over budget, error or dead-air rate), not every error.",
    "whyItExists": "Voice problems are intermittent and subjective, and you cannot ask the caller to retry. Without per-call evidence you guess; with it you can find the slow stage, the failing provider or the confusing prompt. The alternative of listening to random recordings does not scale and exposes more private data.",
    "whenToUse": "From the first pilot call: assign call ids and log structured turn events before you have traffic. Add latency percentiles and outcome metrics at launch, alerts once you have a baseline, and traces when stage-level debugging matters.",
    "whenNotToUse": "Do not log raw audio or full transcripts forever by default; keep only what you need, redacted and with retention limits. Avoid heavy tracing of every internal function; stage-level spans for each external call are usually enough and cheaper.",
    "commonMistakes": [
      "Reporting only average latency, which hides the slow turns callers notice; track p95 or p99 per stage.",
      "No shared call id across telephony, STT, model and tool logs, so events cannot be joined during an incident.",
      "Logging raw transcripts with card numbers, names or health details instead of redacting at the source.",
      "Measuring latency from the wrong start point (request sent, not end of caller speech) so it does not match what the caller feels.",
      "Alerting on every error rather than symptoms, causing alert fatigue until real alerts are ignored."
    ],
    "exercises": [
      {
        "difficulty": "Easy",
        "prompt": "Explain logs, metrics and traces for a voice call and give one question each answers. Why is p95 more useful than the mean for turn latency?"
      },
      {
        "difficulty": "Medium",
        "prompt": "Extend the latency script to report per-stage times (STT to first token, first token to first audio) and print which stage is slowest on the worst turn."
      },
      {
        "difficulty": "Medium",
        "prompt": "Mini-project: instrument a toy call simulator with call-id-tagged JSON events, then write a script that prints a one-call timeline and a daily summary of outcomes and p95 latency."
      },
      {
        "difficulty": "Hard",
        "prompt": "Break it on purpose: drop events, duplicate events, swap timestamps out of order, and feed PII variants (spaced card digits, uppercase emails). Make the report and redactor robust and test each case."
      },
      {
        "difficulty": "Hard",
        "prompt": "Write a one-page observability README: event schema, metric list with definitions, alert thresholds and owners, retention and redaction policy, and the steps to debug one complained-about call."
      }
    ],
    "interviewQuestions": [
      {
        "question": "What would you measure first on a new voice agent?",
        "answer": "Call outcomes (resolved, escalated, abandoned), time to first audio per turn with p50 and p95, error rate per provider, and dead-air events. They tie directly to caller experience and tell you where to dig next."
      },
      {
        "question": "Why break latency into stages?",
        "answer": "Because a total number does not say what to fix. Splitting STT finalisation, LLM first token and TTS first audio shows which component regressed after a change, and lets you set a budget per stage."
      },
      {
        "question": "A customer complains about one call yesterday. How do you investigate?",
        "answer": "Look up the call id, open its trace and event timeline, read the redacted transcript, check provider errors and turn latencies, and listen to the recording only if policy permits. Then add the pattern as a test fixture and, if it is systemic, an alert."
      },
      {
        "question": "How do you handle PII in voice logs?",
        "answer": "Redact or tokenise sensitive values before storage, minimise what you log, limit retention, control access to recordings, and respect consent. Test the redactor against format variants, because a missed pattern is a leak, and remember spoken numbers appear as words in transcripts."
      },
      {
        "question": "Average latency is 900ms but customers say it is slow. What do you check?",
        "answer": "Percentiles and distribution: p95 and p99 likely show a long tail. Check by stage, by provider, by time of day and by call type, and look for dead-air events."
      },
      {
        "question": "What would you alert on?",
        "answer": "Symptoms with thresholds from a baseline: p95 time to first audio above budget, provider error rate, dead-air rate, abandonment, and escalation spikes. Each alert needs an owner and a runbook."
      }
    ],
    "relatedTopics": [
      "voice-agent-latency",
      "voice-agent-testing",
      "call-failure-recovery",
      "call-recording-and-consent"
    ],
    "keywords": [
      "observability",
      "latency percentiles",
      "call id",
      "traces",
      "dead air",
      "redaction"
    ]
  }
];
