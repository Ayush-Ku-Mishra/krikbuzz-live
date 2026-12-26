import ChatMessage from "../models/ChatMessage.js";
import { isAbusive } from "../services/moderationService.js";
import { broadcast } from "../sockets/hub.js";

const toPublic = (m) => ({ id: String(m._id), name: m.name, text: m.text });

export async function getChat(req, res) {
  const rows = await ChatMessage.find({ matchId: req.params.id })
    .sort({ _id: -1 })
    .limit(50)
    .lean();
  res.json({ messages: rows.reverse().map(toPublic) });
}

export async function postChat(req, res) {
  if (req.params.id !== "demo")
    return res.status(404).json({ message: "Match not found" });
  const text = typeof req.body?.text === "string" ? req.body.text.trim() : "";
  if (!text || text.length > 200)
    return res
      .status(400)
      .json({ message: "Message must be 1 to 200 characters" });
  if (await isAbusive(text))
    return res
      .status(422)
      .json({ message: "Message blocked: keep it respectful" });

  const saved = await ChatMessage.create({
    matchId: "demo",
    userId: req.user._id,
    name: req.user.name,
    text,
  });
  const message = toPublic(saved);
  broadcast("demo", { type: "chat", message });
  res.status(201).json({ message });
}
