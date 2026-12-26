import { createClient } from "redis";

const CHANNEL = "krikbuzz";
let publisher = null;

export async function startBus(onData) {
  if (!process.env.REDIS_URL) return;

  const client = createClient({ url: process.env.REDIS_URL });
  const subscriber = client.duplicate(); // a subscriber needs its own connection
  client.on("error", (e) => console.error("Redis:", e.message));
  subscriber.on("error", (e) => console.error("Redis:", e.message));

  await client.connect();
  await subscriber.connect();
  await subscriber.subscribe(CHANNEL, (text) => onData(JSON.parse(text)));
  publisher = client;
  console.log("Redis connected");
}

// false means Redis isn't available, so the caller delivers locally
export function publish(data) {
  if (!publisher?.isReady) return false;
  publisher
    .publish(CHANNEL, JSON.stringify(data))
    .catch((e) => console.error("Redis:", e.message));
  return true;
}
