import express from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = 3000;

app.use(express.json());

const scoresPath = path.join(process.cwd(), "data", "scores.json");
const publicPath = path.join(process.cwd(), "public");

app.use(express.static(publicPath));

function readScores() {
  try {
    const data = fs.readFileSync(scoresPath, "utf8");
    const scores = JSON.parse(data);

    if (Array.isArray(scores)) {
      return scores;
    }

    return [];
  } catch (error) {
    return [];
  }
}

function writeScores(scores) {
  const data = JSON.stringify(scores, null, 4);

  fs.writeFileSync(scoresPath, data);
}

app.get("/api/scores", (req, res) => {
  const scores = readScores();

  scores.sort((a, b) => b.score - a.score);

  const result = scores.slice(0, 10);

  res.status(200).json(result);
});

app.post("/api/scores", (req, res) => {
  try {
    const { name, score } = req.body;

  if (typeof name !== "string") {
    return res.status(400).json({
      error: "Ism matn korinishida bolishi shart",
    });
  }

  if (name.trim().length === 0 || name.length > 20) {
    return res.status(400).json({
      error: "Ism 1 dan 20 belgigacha bolishi kerak",
    });
  }

  if (!(typeof score === "number" && Number.isInteger(score))) {
    return res.status(400).json({
      error: "Ochko butun son bolishi kerak",
    });
  }

  if (score < 0 || score > 200) {
    return res.status(400).json({
      error: "Chetlashga harakat qilish",
    });
  }

  const scores = readScores();

  const newScore = {
    name: name.trim(),
    score: score,
    date: new Date().toISOString(),
  };

  scores.push(newScore);

  writeScores(scores);

  res.status(201).json(newScore);
  } catch (error) {
    console.log(error)
    return res.status(500).json('Xatolik')
  }
});

app.listen(PORT, () => console.log("Server is running"));