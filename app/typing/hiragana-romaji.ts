// Hiragana → Romaji conversion
// Returns array of (hiragana_token, romaji) pairs so we can track per-kana progress

type Token = { kana: string; romaji: string };

const ROMAJI_MAP: Record<string, string> = {
  あ: "a", い: "i", う: "u", え: "e", お: "o",
  か: "ka", き: "ki", く: "ku", け: "ke", こ: "ko",
  さ: "sa", し: "shi", す: "su", せ: "se", そ: "so",
  た: "ta", ち: "chi", つ: "tsu", て: "te", と: "to",
  な: "na", に: "ni", ぬ: "nu", ね: "ne", の: "no",
  は: "ha", ひ: "hi", ふ: "fu", へ: "he", ほ: "ho",
  ま: "ma", み: "mi", む: "mu", め: "me", も: "mo",
  や: "ya", ゆ: "yu", よ: "yo",
  ら: "ra", り: "ri", る: "ru", れ: "re", ろ: "ro",
  わ: "wa", を: "wo", ん: "n",
  が: "ga", ぎ: "gi", ぐ: "gu", げ: "ge", ご: "go",
  ざ: "za", じ: "ji", ず: "zu", ぜ: "ze", ぞ: "zo",
  だ: "da", ぢ: "ji", づ: "zu", で: "de", ど: "do",
  ば: "ba", び: "bi", ぶ: "bu", べ: "be", ぼ: "bo",
  ぱ: "pa", ぴ: "pi", ぷ: "pu", ぺ: "pe", ぽ: "po",
};

// 拗音 (combined kana like きゃ) - palatalized
const COMBO_MAP: Record<string, string> = {
  きゃ: "kya", きゅ: "kyu", きょ: "kyo",
  しゃ: "sha", しゅ: "shu", しょ: "sho", しぇ: "she",
  ちゃ: "cha", ちゅ: "chu", ちょ: "cho",
  にゃ: "nya", にゅ: "nyu", にょ: "nyo",
  ひゃ: "hya", ひゅ: "hyu", ひょ: "hyo",
  みゃ: "mya", みゅ: "myu", みょ: "myo",
  りゃ: "rya", りゅ: "ryu", りょ: "ryo",
  ぎゃ: "gya", ぎゅ: "gyu", ぎょ: "gyo",
  じゃ: "ja", じゅ: "ju", じょ: "jo", じぇ: "je",
  びゃ: "bya", びゅ: "byu", びょ: "byo",
  ぴゃ: "pya", ぴゅ: "pyu", ぴょ: "pyo",
};

// Small kana that can stand alone (e.g., けっぷ has small っ; ぁ in ファ etc.)
const SMALL_VOWEL_MAP: Record<string, string> = {
  ぁ: "la", ぃ: "li", ぅ: "lu", ぇ: "le", ぉ: "lo",
  ゃ: "lya", ゅ: "lyu", ょ: "lyo",
};

const PUNCTUATION_MAP: Record<string, string> = {
  "、": ",",
  "。": ".",
  "・": "/",
  "「": "[",
  "」": "]",
  "ー": "-",
  " ": " ",
};

/**
 * Tokenize a hiragana sentence into kana tokens with their romaji.
 * Handles: 拗音 (combo), 促音 (small つ doubles next consonant),
 *          撥音 (ん becomes "nn" before vowels/y or end of clause).
 */
export function tokenize(text: string): Token[] {
  const tokens: Token[] = [];
  const chars = Array.from(text);
  let i = 0;
  while (i < chars.length) {
    const c = chars[i];
    const next = chars[i + 1] || "";

    // Punctuation
    if (PUNCTUATION_MAP[c] !== undefined) {
      tokens.push({ kana: c, romaji: PUNCTUATION_MAP[c] });
      i++;
      continue;
    }

    // 促音 (small っ) — doubles next consonant
    if (c === "っ") {
      // Look ahead for combo or single
      const combo2 = c + next + (chars[i + 2] || "");
      const combo = next + (chars[i + 2] || "");
      let nextRomaji: string | null = null;
      if (COMBO_MAP[combo]) nextRomaji = COMBO_MAP[combo];
      else if (ROMAJI_MAP[next]) nextRomaji = ROMAJI_MAP[next];
      if (nextRomaji && /^[a-z]/.test(nextRomaji)) {
        tokens.push({ kana: "っ", romaji: nextRomaji[0] });
        i++;
        continue;
      }
      // fallback
      tokens.push({ kana: "っ", romaji: "ltu" });
      i++;
      continue;
    }

    // 拗音 / combo (2-char)
    const pair = c + next;
    if (COMBO_MAP[pair]) {
      tokens.push({ kana: pair, romaji: COMBO_MAP[pair] });
      i += 2;
      continue;
    }

    // 撥音 (ん) — context-aware
    if (c === "ん") {
      const nextC = next;
      // If followed by a vowel or y or another ん, use "nn"
      const vowelOrY = /^[あいうえおやゆよ]/;
      if (vowelOrY.test(nextC) || nextC === "ん" || nextC === "") {
        tokens.push({ kana: "ん", romaji: "nn" });
      } else {
        tokens.push({ kana: "ん", romaji: "n" });
      }
      i++;
      continue;
    }

    // Single hiragana
    if (ROMAJI_MAP[c]) {
      tokens.push({ kana: c, romaji: ROMAJI_MAP[c] });
      i++;
      continue;
    }
    if (SMALL_VOWEL_MAP[c]) {
      tokens.push({ kana: c, romaji: SMALL_VOWEL_MAP[c] });
      i++;
      continue;
    }

    // Unknown — skip
    tokens.push({ kana: c, romaji: c });
    i++;
  }
  return tokens;
}

/** Convert tokens to flat romaji string */
export function toRomaji(tokens: Token[]): string {
  return tokens.map((t) => t.romaji).join("");
}

/** Given current romaji index, find which token it belongs to (and offset within) */
export function tokenAtRomajiIndex(
  tokens: Token[],
  index: number,
): { tokenIndex: number; charOffset: number } {
  let cum = 0;
  for (let i = 0; i < tokens.length; i++) {
    const len = tokens[i].romaji.length;
    if (index < cum + len) {
      return { tokenIndex: i, charOffset: index - cum };
    }
    cum += len;
  }
  return { tokenIndex: tokens.length, charOffset: 0 };
}
