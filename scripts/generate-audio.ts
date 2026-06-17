import { mkdir } from "node:fs/promises";
import { createWriteStream } from "node:fs";
import path from "node:path";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { MsEdgeTTS, OUTPUT_FORMAT } from "msedge-tts";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const audioDir = path.resolve(__dirname, "..", "server", "audio");

const voice = "es-AR-ElenaNeural";
const prosody = {
  rate: "-6%",
  pitch: "+4Hz",
  volume: "+0%",
};

const messages = [
  {
    filename: "espere-un-momento.mp3",
    text: "Espere un momento, por favor. Ya lo atendemos.",
  },
  {
    filename: "ya-avisamos-al-personal.mp3",
    text: "Ya avisamos al personal. En breve se acercarán a la puerta.",
  },
  {
    filename: "dirijase-a-recepcion.mp3",
    text: "Por favor, diríjase a recepción.",
  },
  {
    filename: "ingresaremos-en-breve.mp3",
    text: "Ingresaremos en breve. Aguarde unos instantes, por favor.",
  },
];

await mkdir(audioDir, { recursive: true });

for (const message of messages) {
  const output = path.join(audioDir, message.filename);
  const tts = new MsEdgeTTS();
  await tts.setMetadata(voice, OUTPUT_FORMAT.AUDIO_24KHZ_96KBITRATE_MONO_MP3);
  const { audioStream } = tts.toStream(message.text, prosody);
  await pipeline(audioStream, createWriteStream(output));
  tts.close();
  console.log(`Generated ${message.filename}`);
}
