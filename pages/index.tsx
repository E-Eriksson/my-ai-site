import { useState, type FormEvent } from "react";
import type {
  FortuneRequest,
  FortuneResponse,
  ReadingType,
} from "../types/shared";
import { getFortune } from "../lib/client";
import Head from "next/head";

type Status = "idle" | "loading" | "error" | "ready";

const zodiacSigns = [
  "aries",
  "taurus",
  "gemini",
  "cancer",
  "leo",
  "virgo",
  "libra",
  "scorpio",
  "sagittarius",
  "capricorn",
  "aquarius",
  "pisces",
];

export default function FortuneTellerPage() {
  const [status, setStatus] = useState<Status>("idle");
  const [readingType, setReadingType] = useState<ReadingType>("horoscope");
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<FortuneResponse | null>(null);
  const [formData, setFormData] = useState<Omit<FortuneRequest, "readingType">>(
    {
      zodiacSign: "aries",
      question: "",
    }
  );

  const handleInputChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const selectReadingType = (type: ReadingType) => {
    setReadingType(type);
    setStatus("idle");
    setResult(null);
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setStatus("loading");
    setError(null);
    setResult(null);

    if (!formData.question || formData.question.trim().length < 5) {
      setError("Din fråga måste vara minst 5 tecken lång.");
      setStatus("error");
      return;
    }

    try {
      const criteria: FortuneRequest = { ...formData, readingType };
      const fortuneResult = await getFortune(criteria);
      setResult(fortuneResult);
      setStatus("ready");
    } catch (err) {
      const errorMessage =
        err instanceof Error ? err.message : "Ett okänt fel inträffade.";
      setError(errorMessage);
      setStatus("error");
    }
  };

  return (
    <>
      <Head>
        <title>Sierskans Viskningar - Din Spådom Online</title>
        <meta
          name="description"
          content="Ställ din fråga till stjärnorna eller tarotkorten och få vägledning från Sierskan."
        />
        <link rel="icon" href="/favicon.ico" />
      </Head>
      <div className="bg-gray-900 min-h-screen text-white font-serif p-4 sm:p-8 flex flex-col items-center">
        <div className="w-full max-w-4xl mx-auto">
          <header className="text-center my-8">
            <h1
              className="text-4xl sm:text-6xl font-bold tracking-wider text-purple-300"
              style={{ textShadow: "0 0 10px #c084fc, 0 0 20px #c084fc" }}
            >
              Sierskans Viskningar
            </h1>
            <p className="text-gray-400 mt-2 text-lg">
              Välj din väg och ställ din fråga till kosmos.
            </p>
          </header>

          <main className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-purple-500/30">
            <div className="flex justify-center gap-4 mb-6">
              <button
                onClick={() => selectReadingType("horoscope")}
                className={`px-6 py-2 rounded-lg font-bold transition-all ${
                  readingType === "horoscope"
                    ? "bg-purple-600 text-white shadow-lg"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
              >
                Horoskop
              </button>
              <button
                onClick={() => selectReadingType("tarot")}
                className={`px-6 py-2 rounded-lg font-bold transition-all ${
                  readingType === "tarot"
                    ? "bg-purple-600 text-white shadow-lg"
                    : "bg-gray-700 hover:bg-gray-600"
                }`}
              >
                Tarot
              </button>
            </div>

            <form onSubmit={handleSubmit} className="flex flex-col gap-6">
              <div className="flex flex-col md:flex-row gap-6">
                {readingType === "horoscope" && (
                  <div className="flex-1">
                    <label
                      htmlFor="zodiacSign"
                      className="block mb-2 text-sm font-medium text-gray-300"
                    >
                      Välj ditt stjärntecken
                    </label>
                    <select
                      id="zodiacSign"
                      name="zodiacSign"
                      value={formData.zodiacSign}
                      onChange={handleInputChange}
                      className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-all"
                      disabled={status === "loading"}
                    >
                      {zodiacSigns.map((sign) => (
                        <option key={sign} value={sign} className="capitalize">
                          {sign.charAt(0).toUpperCase() + sign.slice(1)}
                        </option>
                      ))}
                    </select>
                  </div>
                )}
                <div className="flex-1">
                  <label
                    htmlFor="question"
                    className="block mb-2 text-sm font-medium text-gray-300"
                  >
                    Vad grubblar du på?
                  </label>
                  <input
                    type="text"
                    id="question"
                    name="question"
                    value={formData.question}
                    onChange={handleInputChange}
                    placeholder={
                      readingType === "horoscope"
                        ? "Ex: Vad säger stjärnorna om min vecka?"
                        : "Ex: Vilken energi bör jag fokusera på?"
                    }
                    className="w-full p-3 bg-gray-700 border border-gray-600 rounded-lg focus:ring-purple-500 focus:border-purple-500 transition-all"
                    disabled={status === "loading"}
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full p-3 text-lg font-bold bg-purple-600 hover:bg-purple-700 rounded-lg transition-all disabled:bg-gray-500 disabled:cursor-not-allowed transform hover:scale-105"
                disabled={status === "loading"}
              >
                {status === "loading"
                  ? "Söker svar i stjärnorna..."
                  : "Fråga Sierskan"}
              </button>
            </form>
          </main>

          <section className="mt-10">
            {status === "loading" && (
              <div className="text-center p-8 bg-gray-800/50 rounded-lg">
                <div className="animate-pulse text-purple-400">
                  Universum konsulteras...
                </div>
              </div>
            )}

            {status === "error" && (
              <div className="text-center p-8 bg-red-900/50 border border-red-500 rounded-lg">
                <h3 className="text-xl font-bold text-red-300">
                  Ett fel har uppstått
                </h3>
                <p className="text-red-400 mt-2">{error}</p>
              </div>
            )}

            {status === "ready" && result && (
              <div className="bg-gray-800/50 backdrop-blur-sm p-6 sm:p-8 rounded-2xl shadow-2xl border border-purple-500/30 animate-fade-in">
                <h2 className="text-3xl font-bold text-center mb-6 text-purple-300">
                  Sierskans Svar
                </h2>
                <div className="text-lg text-gray-200 leading-relaxed bg-black/20 p-6 rounded-lg border border-gray-700">
                  <p>{result.aiPrediction}</p>
                </div>

                {result.horoscope && (
                  <div className="mt-8 bg-black/20 p-6 rounded-lg border border-gray-700">
                    <h3 className="text-xl font-semibold mb-3 text-purple-400">
                      Dagens Horoskop för {result.horoscope.sun_sign}
                    </h3>
                    <p className="text-gray-300 italic">
                      "{result.horoscope.horoscope}"
                    </p>
                  </div>
                )}

                {result.tarotReading && (
                  <div className="mt-8 bg-black/20 p-6 rounded-lg border border-gray-700 flex flex-col sm:flex-row items-center gap-6">
                    <img
                      src={result.tarotReading.image}
                      alt={result.tarotReading.name}
                      className="w-24 h-auto rounded-lg shadow-lg border-2 border-purple-800"
                      onError={(e) => {
                        e.currentTarget.src =
                          "https://placehold.co/100x170/1a202c/c084fc?text=Bild";
                      }}
                    />
                    <div>
                      <h3 className="text-xl font-semibold text-purple-400">
                        {result.tarotReading.name}
                      </h3>
                      <p className="text-gray-300 mt-2">
                        {result.tarotReading.meaning_up}
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </section>
        </div>
      </div>
    </>
  );
}
